import { View, Text } from 'react-native'
import React, { useState } from 'react'
import GradientScreen from '../layout/ScreenLayout'
import TopProgressStepper from '../ui/TopProgressStepper'
import StepAccordion from '../ui/OnBoardStepFormAccordion'

const RestaurantForm = () => {

    const [activeStep, setActiveStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);


  return (
   <GradientScreen>
      <View>
           <TopProgressStepper
        total={6}
        completed={3}
      />
        <Text>RestaurantForm</Text>
      </View>
   </GradientScreen>
  )
}

export default RestaurantForm