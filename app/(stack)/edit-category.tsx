import React, { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'

import GradientScreen from '@/components/layout/ScreenLayout'
import CommonHeader from '@/components/common/stackHeader'

import { Colors, fontStyle, Typography } from '@/theme'
import AddItemModal from '@/components/common/AddItemBottomSheet'

type SectionType = 'CATEGORY' | 'SUB_CATEGORY' | 'DISH_TYPE' | 'DIETARY_TYPE'

const EditCategory = () => {
  const [category, setCategory] = useState([
    'Main Food',
    'Specialized',
    'Soups',
  ])

  const [subCategory, setSubCategory] = useState([
    'Main Course',
    'Desserts',
  ])

  const [dishType, setDishType] = useState([
    'Salads',
    'Finger Foods',
  ])

  const [modalVisible, setModalVisible] = useState(false)
  const [activeSection, setActiveSection] =
    useState<SectionType>('CATEGORY')

  const openModal = (type: SectionType) => {
    setActiveSection(type)
    setModalVisible(true)
  }

  const handleAddItem = (value: string) => {
    if (activeSection === 'CATEGORY') {
      setCategory(prev => [...prev, value])
    } else if (activeSection === 'SUB_CATEGORY') {
      setSubCategory(prev => [...prev, value])
    } else {
      setDishType(prev => [...prev, value])
    }
  }

  const handleDelete = (type: SectionType, item: string) => {
    if (type === 'CATEGORY') {
      setCategory(prev => prev.filter(i => i !== item))
    } else if (type === 'SUB_CATEGORY') {
      setSubCategory(prev => prev.filter(i => i !== item))
    } else {
      setDishType(prev => prev.filter(i => i !== item))
    }
  }

  const renderChip = (item: string, type: SectionType) => (
    <View key={item} style={styles.chip}>
      <Text style={styles.chipText}>{item}</Text>
      <TouchableOpacity onPress={() => handleDelete(type, item)}>
        <Text style={styles.delete}>✕</Text>
      </TouchableOpacity>
    </View>
  )

  return (
    <GradientScreen>
      <CommonHeader title="Edit Category" />

     
        <View style={styles.container}>
          <Section
            title="Category"
            data={category}
            onAdd={() => openModal('CATEGORY')}
            renderItem={item => renderChip(item, 'CATEGORY')}
          />

          <Section
            title="Sub-Category"
            data={subCategory}
            onAdd={() => openModal('SUB_CATEGORY')}
            renderItem={item => renderChip(item, 'SUB_CATEGORY')}
          />

          <Section
            title="Dish Type"
            data={dishType}
            onAdd={() => openModal('DISH_TYPE')}
            renderItem={item => renderChip(item, 'DISH_TYPE')}
          />

                <Section
            title="Dietary Type"
            data={dishType}
            onAdd={() => openModal('DIETARY_TYPE')}
            renderItem={item => renderChip(item, 'DIETARY_TYPE')}
          />

          <TouchableOpacity style={styles.saveBtn}>
            <Text style={styles.saveText}>Save & Proceed</Text>
          </TouchableOpacity>
        </View>
   

      {/* ✅ REUSABLE BOTTOM SHEET */}
 <AddItemModal
  visible={modalVisible}
  label="Main menu"
  title={
    activeSection === 'CATEGORY'
      ? 'Add Category'
      : activeSection === 'SUB_CATEGORY'
      ? 'Add Sub-Category'
      : 'Add Dish Type'
  }
  placeholder="Enter name"
  onClose={() => setModalVisible(false)}
  onSubmit={handleAddItem}
/>
    </GradientScreen>
  )
}

export default EditCategory
const Section = ({ title, data, onAdd, renderItem }: any) => (
  <View style={{ marginBottom: 24 }}>
    <Text style={styles.title}>{title}</Text>

    <View style={styles.list}>
      {data.map(renderItem)}
    </View>

    <TouchableOpacity onPress={onAdd}>
      <Text style={styles.addMore}>+ Add More</Text>
    </TouchableOpacity>
  </View>
)
const styles = StyleSheet.create({
  container: { marginTop:40, padding: 20,backgroundColor:Colors.textLight ,height:"100%", borderTopRightRadius:20,borderTopLeftRadius:20,  },

  title: {
    fontSize:Typography.h2,
    fontFamily:fontStyle.semiBold,
    marginBottom: 8,
  },

  list: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15a321ff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },

  chipText: { color: '#ffffffff' },
  delete: { marginLeft: 6, color: '#abffb0ff' },

  addMore: {
    marginTop: 8,
    color: '#2E7D32',
    fontWeight: '500',
  },

  saveBtn: {
    backgroundColor: '#5DBB2F',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
  },

  saveText: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: '600',
  },
})
