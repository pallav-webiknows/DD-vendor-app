import { FlatList, StyleSheet, Text, View,Pressable } from 'react-native'
import React, { useState } from 'react'
import GradientScreen from '@/components/layout/ScreenLayout'
import BottomDrawer from '@/components/ui/BottomDrawer'
import { Colors, fontStyle, Typography } from '@/theme'
import { PrimaryButton } from '@/components/common/primaryButton'
import { router } from 'expo-router'


const branchData = [
    {
        id: 1,
        name: 'Branch 1',
        address: '123 Main St, City',
    }, {
        id: 2,
        name: 'Branch 2',
        address: '456 Market St, City',
    }, {

        id: 3,
        name: 'Branch 3',
        address: '789 Broadway, City',
    }
]




const Index = () => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return (
    <GradientScreen>
      <View style={styles.branchContainer}>
        <BottomDrawer heightPercent={0.8}>
            <View style={{flex:1,}}>
              <Text style={{ color: Colors.textDark,fontFamily:fontStyle.regular,fontSize:Typography.body}}>
                Please select your branch to proceed.
              </Text>
          <FlatList
            data={branchData}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingVertical: 12,position:"relative", }}
            renderItem={({ item }) => (
              <BranchCard
                item={item}
                selected={item.id === selectedId}
                onPress={() => setSelectedId(item.id)}
              />
            )}
          />
          <View style={{ marginBottom: 16,position:"fixed",bottom:0,}}>

          <PrimaryButton fullWidth title='Proceed'  disabled={!selectedId} onPress={()=>router.push('/home')}/>
          </View>
            </View>
        </BottomDrawer>
      </View>
    </GradientScreen>
  );
};

export default Index;

const styles = StyleSheet.create({
  branchContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: Colors.gray300, // gray border
    borderRadius: 16, // small rounded
    padding: 16,
    marginBottom: 12,

  },

  cardActive: {
    backgroundColor: Colors.lightBackground, 
    color:Colors.textLight,
    borderColor: Colors.primary,    
  },

  name: {
    fontSize:Typography.h2,
    fontFamily: fontStyle.medium,

    color:Colors.textDark,
    marginBottom: 4,
  },

  address: {
    fontSize: Typography.body,
    color: Colors.gray600,
    fontFamily: fontStyle.regular,
  },

  textActive: {
    color: Colors.textDark,
    fontFamily: fontStyle.bold,
  },
});





const BranchCard = ({
  item,
  selected,
  onPress,
}: {
  item: { id: number; name: string; address: string };
  selected: boolean;
  onPress: () => void;
}) => {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        selected && styles.cardActive,
      ]}
    >
      <Text
        style={[
          styles.name,
          selected && styles.textActive,
        ]}
      >
        {item.name}
      </Text>

      <Text
        style={[
          styles.address,
          selected && styles.textActive,
        ]}
      >
        {item.address}
      </Text>
    </Pressable>
  );
};


