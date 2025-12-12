"""
Quick migration script to add missing updated_at column to quest_performance_analytics table
"""
from app.core.supabase import supabase_admin

def run_migration():
    """Add updated_at column to quest_performance_analytics table"""
    
    # SQL to add the missing column
    sql = """
    ALTER TABLE quest_performance_analytics 
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
    
    UPDATE quest_performance_analytics 
    SET updated_at = created_at 
    WHERE updated_at IS NULL;
    """
    
    try:
        # Execute the migration using Supabase RPC or direct SQL
        result = supabase_admin.rpc('exec_sql', {'query': sql}).execute()
        print("✅ Migration completed successfully!")
        print(f"Result: {result}")
    except Exception as e:
        print(f"⚠️  Migration via RPC failed: {e}")
        print("\nPlease run this SQL in Supabase SQL Editor:")
        print("=" * 60)
        print(sql)
        print("=" * 60)

if __name__ == "__main__":
    run_migration()
