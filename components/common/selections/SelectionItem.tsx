import React from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import { Colors, Typography, fontStyle } from '@/theme'

type Props = {
  label: string
  selected: boolean
  onPress: () => void
  type?: 'radio' | 'checkbox'
}

const SelectionItem = ({ label, selected, onPress, type = 'checkbox' }: Props) => {
  const size = type === 'radio' ? 18 : 18
  const innerSize = type === 'radio' ? 8 : 10

  return (
    <TouchableOpacity onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: type === 'radio' ? size / 2 : 4,
          borderWidth: 1.5,
          borderColor: selected ? Colors.primary : Colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        {selected && (
          <View
            style={{
              width: innerSize,
              height: innerSize,
              borderRadius: type === 'radio' ? innerSize / 2 : 2,
              backgroundColor: Colors.primary,
            }}
          />
        )}
      </View>

      <Text style={{ fontSize: Typography.body, fontFamily: fontStyle.regular }}>
        {label}
      </Text>
    </TouchableOpacity>
  )
}

export default SelectionItem
