import { View, Text } from 'react-native'
import React from 'react'
import GradientScreen from '@/components/layout/ScreenLayout'
import CommonHeader from '@/components/common/stackHeader'
import BottomDrawer from '@/components/ui/BottomDrawer'

const AddNewItem = () => {
    return (
        <GradientScreen>
            <CommonHeader title='Add new Item' />
            <View>
                <Text>AddNewItem</Text>

            </View>        </GradientScreen>
    )
}

export default AddNewItem