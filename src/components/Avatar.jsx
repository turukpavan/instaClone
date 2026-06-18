import React from 'react'
import { View, Text, Image } from 'react-native'

const Avatar = ({ uri, name, size = 50 }) => {
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
        }}
      />
    )
  }

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Text>{name?.[0]?.toUpperCase() || '?'}</Text>
    </View>
  )
}

export default Avatar