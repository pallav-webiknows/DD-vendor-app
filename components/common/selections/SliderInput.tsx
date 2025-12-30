import React from 'react'
import { View, Text } from 'react-native'
import Slider from '@react-native-community/slider'
import { Colors, Typography } from '@/theme'

const SliderInput = ({ label, value, onChange, min = 0, max = 100 }: any) => (
  <View style={{ marginVertical: 12 }}>
    <Text style={{ marginBottom: 8 }}>
      {label}: {value}%
    </Text>
    <Slider
      value={value}
      minimumValue={min}
      maximumValue={max}
      onValueChange={onChange}
      minimumTrackTintColor={Colors.primary}
      maximumTrackTintColor={Colors.gray300}
      thumbTintColor={Colors.primary}
    />
  </View>
)

export default SliderInput
