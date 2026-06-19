import React from 'react'
import { Text } from 'react-native'

const Icon = ({ name, size = 24, color = '#000' }) => {
  const icons = {
    close:    '✕',
    image:    '🖼',
    camera:   '📷',
    tag:      '#',
    location: '📍',
    chevron:  '›',
    check:    '✓',
  }
  return (
    <Text style={{ fontSize: size, color, lineHeight: size + 4 }}>
      {icons[name] ?? '?'}
    </Text>
  )
}

export default Icon