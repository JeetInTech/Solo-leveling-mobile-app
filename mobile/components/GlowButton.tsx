import React from 'react'
import { TouchableOpacity, Text, ActivityIndicator, TouchableOpacityProps } from 'react-native'
import { styles } from '../styles/components/GlowButtonStyles'

interface GlowButtonProps extends TouchableOpacityProps {
  title: string
  loading?: boolean
  variant?: 'primary' | 'purple' | 'success' | 'danger'
}

export const GlowButton: React.FC<GlowButtonProps> = ({
  title,
  loading = false,
  variant = 'primary',
  disabled,
  style,
  ...props
}) => {
  const getVariantStyle = () => {
    switch (variant) {
      case 'purple':
        return styles.purpleVariant
      case 'success':
        return styles.successVariant
      case 'danger':
        return styles.dangerVariant
      default:
        return null
    }
  }

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getVariantStyle(),
        disabled && styles.disabled,
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color="#F5F5F5" />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </TouchableOpacity>
  )
}
