import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
} from "react-native";
import React, { useState } from "react";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import BottomDrawer from "@/components/ui/BottomDrawer";
import { FloatingInput } from "@/components/common/FloatingInput";
import Divider from "@/components/common/Divider";
import { PrimaryButton } from "@/components/common/primaryButton";
import SearchBar from "@/components/common/SearchBar";


const AddNewItem = () => {
  const [availability, setAvailability] = useState<"in" | "out">("in");
  const [nonVeg, setNonVeg] = useState(true);
const [search, setSearch] = useState("");


  return (
    <GradientScreen>
      <CommonHeader title="Add new item" />
        {/* <SearchBar
  value={search}
  onChangeText={setSearch}
  onSearchPress={() => console.log("Searching:", search)}
  onMicPress={() => console.log("Voice search")}
 /> */}
      <BottomDrawer heightPercent={0.9}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          {/* BASIC DETAILS */}
          <FloatingInput label="Dish Name" required value="" onChange={() => ""} />
          <FloatingInput
            label="Description"
            required
            multiline
            value=""
            onChange={() => ""}
          />
          <FloatingInput label="Price" type="number" required value="" onChange={() => ""} />
          <FloatingInput
            label="Sale Price"
            required
            value=""
            onChange={() => ""}
          />

          <Divider />

          {/* CATEGORY */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginVertical: 12,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700" }}>
              Category
            </Text>
            <TouchableOpacity>
              <Text style={{ color: "#63B82F", fontWeight: "700" }}>
                Add
              </Text>
            </TouchableOpacity>
          </View>

          <FloatingInput
            label="Special Instruction"
            value=""
            type="message"
            onChange={() => ""}
          />
          <FloatingInput label="Ingredients"  type="message" value="" onChange={() => ""} />
          <FloatingInput label="Tags" value="" onChange={() => ""} />

          <Divider />

          {/* AVAILABILITY */}
          <Text
            style={{
              fontSize: 16,
              fontWeight: "700",
              marginBottom: 12,
            }}
          >
            Availability
          </Text>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={() => setAvailability("out")}
              style={{
                flex: 1,
                paddingVertical: 14,
                borderRadius: 12,
                borderWidth: 1,
                borderColor:
                  availability === "out" ? "#E11D48" : "#CBD5E1",
                backgroundColor:
                  availability === "out" ? "#FEE2E2" : "#FFF",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color:
                    availability === "out" ? "#E11D48" : "#64748B",
                  fontWeight: "700",
                }}
              >
                out of stock
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setAvailability("in")}
              style={{
                flex: 1,
                paddingVertical: 14,
                borderRadius: 12,
                backgroundColor: "#D1FAE5",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: "#15803D",
                  fontWeight: "700",
                }}
              >
                in stock
              </Text>
            </TouchableOpacity>
          </View>

          <Divider />

          {/* NON-VEG */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "700" }}>
              Non-Veg
            </Text>
            <Switch
              value={nonVeg}
              onValueChange={setNonVeg}
              trackColor={{ true: "#63B82F" }}
            />
          </View>

          <PrimaryButton
            title="Save & Proceed"
            fullWidth
            onPress={() => {}}
          />
        </ScrollView>
      </BottomDrawer>
    </GradientScreen>
  );
};

export default AddNewItem;

