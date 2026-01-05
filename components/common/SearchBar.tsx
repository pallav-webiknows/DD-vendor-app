import React from "react";
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from "react-native";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { Colors, fontStyle } from "@/theme";

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;

  onSearchPress?: () => void;
  onMicPress?: () => void;

  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;

  showSearchIcon?: boolean;
  showMicIcon?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = "Search",
  onSearchPress,
  onMicPress,
  containerStyle,
  inputStyle,
  showSearchIcon = true,
  showMicIcon = true,
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
  

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.gray300}
        style={[styles.input, inputStyle]}
        returnKeyType="search"
        onSubmitEditing={onSearchPress}
      />

      {showMicIcon && (
        <TouchableOpacity onPress={onMicPress}>
          <FontAwesome5 name="microphone-alt" size={24} color={Colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default SearchBar;


const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.gray100,
    borderRadius: 10,
    paddingHorizontal: 16,
    height: 48,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color:Colors.textDark,
    fontFamily:fontStyle.regular
  },
});
