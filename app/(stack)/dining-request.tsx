import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import Modal from "react-native-modal";
import GradientScreen from "@/components/layout/ScreenLayout";
import CommonHeader from "@/components/common/stackHeader";
import { Ionicons } from "@expo/vector-icons";
import { Colors, Typography, fontStyle } from "@/theme";

/* ------------------------------------------------ */
/* DUMMY DATA */
/* ------------------------------------------------ */

const setupsData = [
  {
    id: 1,
    type: "Weekend Dining",
    discount_percentage: "50%",
    days: ["Friday", "Saturday"],
    start_time: "07:00 PM",
    end_time: "10:00 PM",
    maximun_guest_count: 40,
    image:
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5"
  }
];

const initialBookings = [
  {
    booking_id: 1001,
    user_name: "Adele Hinton",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    date: "16 Mar 2026",
    time_slot: "09:00 PM",
    type: "Dinner",
    guests: 4,
    cover_charge: 50,
    status: "upcoming"
  },
  {
    booking_id: 1002,
    user_name: "John Smith",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    date: "17 Mar 2026",
    time_slot: "01:00 PM",
    type: "Lunch",
    guests: 2,
    cover_charge: 30,
    status: "accepted"
  }
];

/* ------------------------------------------------ */
/* SETUP CARD */
/* ------------------------------------------------ */

const SetupCard = ({ item }) => (
  <View style={styles.setupCard}>
    <Image source={{ uri: item.image }} style={styles.setupImage} />

    <View style={styles.setupContent}>
      <View style={styles.rowBetween}>
        <Text style={styles.setupTitle}>{item.type}</Text>

        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>
            {item.discount_percentage} OFF
          </Text>
        </View>
      </View>

      <Text style={styles.grayText}>
        {item.days.join(", ")}
      </Text>

      <Text style={styles.grayText}>
        {item.start_time} - {item.end_time}
      </Text>

      <Text style={styles.grayText}>
        Max Guests: {item.maximun_guest_count}
      </Text>

      <TouchableOpacity style={styles.deleteBtn}>
        <Ionicons name="trash-outline" size={16} color="#fff" />
      </TouchableOpacity>
    </View>
  </View>
);

/* ------------------------------------------------ */
/* MAIN SCREEN */
/* ------------------------------------------------ */

export default function DiningRequest() {

  const [activeTab, setActiveTab] = useState("setup");
  const [filter, setFilter] = useState("upcoming");

  const [bookings, setBookings] = useState(initialBookings);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const [paymentType, setPaymentType] = useState("Cash");
  const [amountPaid, setAmountPaid] = useState("");

  /* ------------------------------------------------ */
  /* ACTIONS */
  /* ------------------------------------------------ */

  const acceptBooking = (id) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === id ? { ...b, status: "accepted" } : b
      )
    );
  };

  const openCompleteModal = (booking) => {
    setSelectedBooking(booking);
    setModalVisible(true);
  };

  const saveCompletion = () => {

    setBookings((prev) =>
      prev.map((b) =>
        b.booking_id === selectedBooking.booking_id
          ? {
            ...b,
            status: "completed",
            paymentType,
            amountPaid
          }
          : b
      )
    );

    setModalVisible(false);
    setAmountPaid("");
  };

  /* ------------------------------------------------ */
  /* BOOKING CARD */
  /* ------------------------------------------------ */

  const BookingCard = ({ item }) => (
    <View style={styles.bookingCard}>

      <View style={styles.rowBetween}>
        <Text style={styles.dateText}>
          {item.date} • {item.time_slot}
        </Text>

        <Text style={styles.bookingId}>
          ID {item.booking_id}
        </Text>
      </View>

      <View style={styles.userRow}>
        <Image source={{ uri: item.image }} style={styles.avatar} />

        <View style={{ flex: 1 }}>
          <Text style={styles.userName}>{item.user_name}</Text>

          <Text style={styles.grayText}>
            {item.type} • {item.guests} Guests
          </Text>

          <Text style={styles.grayText}>
            Cover Charge ₹{item.cover_charge}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* UPCOMING */}
      {item.status === "upcoming" && (
        <View style={styles.actionRow}>

          <TouchableOpacity style={styles.rejectBtn}>
            <Text style={styles.rejectText}>Reject</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.acceptBtn}
            onPress={() => acceptBooking(item.booking_id)}
          >
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>

        </View>
      )}

      {/* ACCEPTED */}
      {item.status === "accepted" && (
        <TouchableOpacity
          style={styles.completeBtn}
          onPress={() => openCompleteModal(item)}
        >
          <Text style={styles.completeText}>
            Mark Completed
          </Text>
        </TouchableOpacity>
      )}

      {/* COMPLETED */}
      {item.status === "completed" && (
        <View>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>
              Completed
            </Text>
          </View>

          <Text style={styles.grayText}>
            Paid ₹{item.amountPaid} via {item.paymentType}
          </Text>

        </View>
      )}

    </View>
  );

  /* ------------------------------------------------ */
  /* FILTER BOOKINGS */
  /* ------------------------------------------------ */

  const filteredBookings = bookings.filter(
    (b) => b.status === filter
  );

  /* ------------------------------------------------ */
  /* UI */
  /* ------------------------------------------------ */

  return (
    <GradientScreen>

      <CommonHeader title="Dining Management" />

      {/* TOP TAB */}

      <View style={styles.tabRow}>

        <TouchableOpacity
          style={[
            styles.tabBtn,
            activeTab === "setup" && styles.activeTab
          ]}
          onPress={() => setActiveTab("setup")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "setup" && styles.activeTabText
            ]}
          >
            Your Setups
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabBtn,
            activeTab === "requests" && styles.activeTab
          ]}
          onPress={() => setActiveTab("requests")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "requests" && styles.activeTabText
            ]}
          >
            Dine-In Requests
          </Text>
        </TouchableOpacity>

      </View>

      {/* REQUEST FILTER */}

      {activeTab === "requests" && (

        <View style={styles.filterRow}>

          {["upcoming", "accepted", "completed"].map((f) => (

            <TouchableOpacity
              key={f}
              style={[
                styles.filterBtn,
                filter === f && styles.filterActive
              ]}
              onPress={() => setFilter(f)}
            >

              <Text
                style={[
                  styles.filterText,
                  filter === f && { color: "#fff" }
                ]}
              >
                {f.toUpperCase()}
              </Text>

            </TouchableOpacity>

          ))}

        </View>

      )}

      {/* LIST */}

      {activeTab === "setup" ? (

        <FlatList
          data={setupsData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <SetupCard item={item} />}
          contentContainerStyle={{ padding: 16 }}
        />

      ) : (

        <FlatList
          data={filteredBookings}
          keyExtractor={(item) => item.booking_id.toString()}
          renderItem={({ item }) => <BookingCard item={item} />}
          contentContainerStyle={{ padding: 16 }}
        />

      )}

      {/* PAYMENT MODAL */}

      <Modal
  isVisible={modalVisible}
  onBackdropPress={() => setModalVisible(false)}
  onSwipeComplete={() => setModalVisible(false)}
  swipeDirection="down"
  style={styles.bottomModal}
  backdropOpacity={0.4}
>

  <KeyboardAvoidingView
    behavior={Platform.OS === "ios" ? "padding" : undefined}
  >

    <View style={styles.modalContainer}>

      {/* drag handle */}
      <View style={styles.dragHandle} />

      {/* close button */}
      <TouchableOpacity
        style={styles.closeBtn}
        onPress={() => setModalVisible(false)}
      >
        <Ionicons name="close" size={22} />
      </TouchableOpacity>

      <Text style={styles.modalTitle}>
        Complete Booking
      </Text>

      <Text style={styles.grayText}>
        Payment Method
      </Text>

      <View style={styles.paymentRow}>

        {["Cash", "UPI", "Card"].map((p) => (
          <TouchableOpacity
            key={p}
            style={[
              styles.paymentBtn,
              paymentType === p && styles.paymentActive
            ]}
            onPress={() => setPaymentType(p)}
          >
            <Text
              style={[
                styles.paymentText,
                paymentType === p && styles.paymentActiveText
              ]}
            >
              {p}
            </Text>
          </TouchableOpacity>
        ))}

      </View>

      <Text style={styles.grayText}>
        Amount Paid
      </Text>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="Enter amount"
        value={amountPaid}
        onChangeText={setAmountPaid}
      />

      <TouchableOpacity
        style={styles.saveBtn}
        onPress={saveCompletion}
      >
        <Text style={styles.saveText}>
          Complete Booking
        </Text>
      </TouchableOpacity>

    </View>

  </KeyboardAvoidingView>

</Modal>

    </GradientScreen>
  );
}

/* ------------------------------------------------ */
/* STYLES */
/* ------------------------------------------------ */

const styles = StyleSheet.create({

  tabRow: {
    flexDirection: "row",
    margin: 16,
    backgroundColor:Colors.primary,
    borderRadius: 8
  },

  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center"
  },

  activeTab: {
    backgroundColor: Colors.textLight,
    borderRadius: 8
  },

  tabText: {
    color: Colors.textLight,
  },

  activeTabText: {
    color:Colors.darkGreen
  },
bottomModal: {
  justifyContent: "flex-end",
  margin: 0
},
  filterRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 10
  },

  filterBtn: {
    backgroundColor: "#E8F7EC",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 5
  },

  filterActive: {
    backgroundColor: Colors.primary
  },

  filterText: {
    color: Colors.primary
  },

  setupCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    marginBottom: 16,
    overflow: "hidden"
  },

  setupImage: {
    height: 140,
    width: "100%"
  },

  setupContent: {
    padding: 16
  },

  setupTitle: {
    fontSize: 16,
    fontFamily: fontStyle.semiBold
  },

  discountBadge: {
    backgroundColor: "#E8F7EC",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8
  },

  discountText: {
    color: "#2E7D32"
  },

  grayText: {
    color: "#777",
    marginTop: 4
  },

  deleteBtn: {
    backgroundColor: "#ff4d4f",
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: "flex-start"
  },

  bookingCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 16
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  dateText: {
    color: "#777"
  },

  bookingId: {
    fontWeight: "600"
  },

  userRow: {
    flexDirection: "row",
    marginTop: 10
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10
  },

  userName: {
    fontWeight: "600"
  },

  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 10
  },

  actionRow: {
    flexDirection: "row"
  },

  rejectBtn: {
    flex: 1,
    backgroundColor: "#FF3B30",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginRight: 6
  },

  acceptBtn: {
    flex: 1,
    backgroundColor: "#DFF2E1",
    padding: 12,
    borderRadius: 10,
    alignItems: "center"
  },

  acceptText: {
    color: "#2E7D32"
  },

  rejectText: {
    color: "#fff"
  },

  completeBtn: {
    backgroundColor: Colors.primary,
    padding: 12,
    borderRadius: 10,
    alignItems: "center"
  },

  completeText: {
    color: "#fff"
  },

  statusBadge: {
    backgroundColor: "#E8F7EC",
    padding: 8,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 5
  },

  statusText: {
    color: "#2E7D32"
  },

  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center"
  },

  modalCard: {
    backgroundColor: "#fff",
    width: "85%",
    padding: 20,
    borderRadius: 20
  },

  

modalContainer: {
  backgroundColor: "#fff",
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  padding: 20,
  paddingBottom: 30
},

dragHandle: {
  width: 40,
  height: 4,
  backgroundColor: "#ccc",
  borderRadius: 10,
  alignSelf: "center",
  marginBottom: 10
},

closeBtn: {
  position: "absolute",
  right: 16,
  top: 14
},

modalTitle: {
  fontSize: 18,
  fontWeight: "600",
  marginBottom: 14
},

paymentRow: {
  flexDirection: "row",
  marginVertical: 10
},

paymentBtn: {
  paddingVertical: 10,
  paddingHorizontal: 16,
  borderRadius: 12,
  backgroundColor: "#F2F2F2",
  marginRight: 10
},

paymentActive: {
  backgroundColor: Colors.primary
},

paymentText: {
  color: "#444",
  fontWeight: "500"
},

paymentActiveText: {
  color: "#fff"
},

input: {
  borderWidth: 1,
  borderColor: "#ddd",
  borderRadius: 12,
  padding: 12,
  marginTop: 6
},

saveBtn: {
  backgroundColor: Colors.primary,
  padding: 14,
  borderRadius: 12,
  marginTop: 16,
  alignItems: "center"
},

saveText: {
  color: "#fff",
  fontWeight: "600"
}

});