import { PrimaryButton } from '@/components/common/primaryButton'
import GradientScreen from '@/components/layout/ScreenLayout'
import { showToast } from '@/utils/toast'
import React from 'react'
import { Text, View } from 'react-native'

export default function index() {


  const Hii =()=>{
    console.log("hii")
    showToast.success("Login successful");
  }

  return (
    <GradientScreen>

    <View>
      <Text>index</Text>
      <PrimaryButton title='hiii'  fullWidth onPress={Hii}/>
    </View>
    </GradientScreen>
  )
}