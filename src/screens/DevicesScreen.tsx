import React, { useState, useMemo } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Switch,
    LayoutAnimation,
    UIManager,
    Platform,
    ScrollView,
    Modal,
    TextInput,
    Pressable,
    Animated,
    Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

if (
    Platform.OS === "android" &&
    UIManager.setLayoutAnimationEnabledExperimental
) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

type DeviceType =
    | "lights"
    | "ac"
    | "tv"
    | "refrigerator"
    | "washing"
    | "microwave";

type Device = {
    id: number;
    name: string;
    type: DeviceType;
    isOn: boolean;
    consumption: string;
    room: string;
    status: string;
    dailyUsage: string;
    monthlyCost: string;
    efficiency: number;
    lastUsed: string;
    schedule: string;
    alert: boolean;
};

type FeatherName = React.ComponentProps<typeof Feather>["name"];

const deviceIcons: Record<DeviceType, FeatherName> = {
    lights: "sun",
    ac: "wind",
    tv: "monitor",
    refrigerator: "thermometer",
    washing: "refresh-ccw",
    microwave: "box",
};

const initialDevices: Device[] = [
    {
        id: 1,
        name: "Living Room Lights",
        type: "lights",
        isOn: true,
        consumption: "12W",
        room: "Living Room",
        status: "On",
        dailyUsage: "2.8 kWh",
        monthlyCost: "₱480.00",
        efficiency: 95,
        lastUsed: "2 hours ago",
        schedule: "Auto",
        alert: false,
    },
    {
        id: 2,
        name: "Air Conditioner",
        type: "ac",
        isOn: false,
        consumption: "1200W",
        room: "Bedroom",
        status: "Off",
        dailyUsage: "0 kWh",
        monthlyCost: "₱1500.00",
        efficiency: 78,
        lastUsed: "6 hours ago",
        schedule: "Manual",
        alert: true,
    },
    {
        id: 3,
        name: "Smart TV",
        type: "tv",
        isOn: true,
        consumption: "85W",
        room: "Living Room",
        status: "On",
        dailyUsage: "1.7 kWh",
        monthlyCost: "₱580.00",
        efficiency: 88,
        lastUsed: "Now",
        schedule: "Manual",
        alert: false,
    },
    {
        id: 4,
        name: "Refrigerator",
        type: "refrigerator",
        isOn: true,
        consumption: "150W",
        room: "Kitchen",
        status: "Always On",
        dailyUsage: "3.6 kWh",
        monthlyCost: "₱780.00",
        efficiency: 92,
        lastUsed: "Always on",
        schedule: "Auto",
        alert: false,
    },
    {
        id: 5,
        name: "Washing Machine",
        type: "washing",
        isOn: false,
        consumption: "500W",
        room: "Utility",
        status: "Off",
        dailyUsage: "0 kWh",
        monthlyCost: "₱671.00",
        efficiency: 85,
        lastUsed: "Yesterday",
        schedule: "Manual",
        alert: false,
    },
    {
        id: 6,
        name: "Microwave",
        type: "microwave",
        isOn: false,
        consumption: "700W",
        room: "Kitchen",
        status: "Off",
        dailyUsage: "0.2 kWh",
        monthlyCost: "₱300.00",
        efficiency: 90,
        lastUsed: "3 hours ago",
        schedule: "Manual",
        alert: false,
    },
];

type Props = { isDarkMode?: boolean };

// Helper function to get usage color based on consumption
const getUsageColor = (consumption: string): { color: string; label: string; bg: string } => {
    const watts = parseInt(consumption);
    if (watts <= 100) {
        return { color: "#22c55e", label: "Low", bg: "#dcfce7" }; // Green
    } else if (watts <= 500) {
        return { color: "#eab308", label: "Medium", bg: "#fef9c3" }; // Yellow
    } else {
        return { color: "#ef4444", label: "High", bg: "#fee2e2" }; // Red
    }
};

export default function DevicesScreen({ isDarkMode = false }: Props) {
    const [devices, setDevices] = useState(initialDevices);
    const [expandedDevice, setExpandedDevice] = useState<number | null>(null);
    const insets = useSafeAreaInsets();

    // Dropdown/menu state
    const [menuVisible, setMenuVisible] = useState(false);
    const [filterRoom, setFilterRoom] = useState<string | null>(null);
    const [sortMode, setSortMode] = useState<"default" | "name" | "consumption">(
        "default"
    );
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);

    // Add Device Modal state
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [newDeviceName, setNewDeviceName] = useState("");
    const [newDeviceRoom, setNewDeviceRoom] = useState("");
    const [newDeviceType, setNewDeviceType] = useState<DeviceType>("lights");
    const [newDeviceConsumption, setNewDeviceConsumption] = useState("");

    // Theme colors
    const colors = {
        bg: isDarkMode ? "#111827" : "#F7F9FC",
        card: isDarkMode ? "#1E293B" : "#fff",
        text: isDarkMode ? "#F8FAFC" : "#111",
        subtext: isDarkMode ? "#9CA3AF" : "#6b7280",
        border: isDarkMode ? "#374151" : "#E5E7EB",
        iconBg: isDarkMode ? "#1E3A5F" : "#E4EEFF",
        iconBgOff: isDarkMode ? "#374151" : "#E5E7EB",
        menu: isDarkMode ? "#1E293B" : "#fff",
        subMenu: isDarkMode ? "#111827" : "#fafafa",
        modalBg: isDarkMode ? "#1E293B" : "#fff",
        inputBg: isDarkMode ? "#374151" : "#f3f4f6",
    };

    const toggleDevice = (id: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setDevices((prev) =>
            prev.map((d) =>
                d.id === id
                    ? {
                          ...d,
                          isOn: !d.isOn,
                          status:
                              d.name === "Refrigerator"
                                  ? "Always On"
                                  : d.isOn
                                  ? "Off"
                                  : "On",
                      }
                    : d
            )
        );
    };

    // derived data: unique rooms
    const rooms = useMemo(() => {
        const set = new Set<string>();
        devices.forEach((d) => set.add(d.room));
        return Array.from(set);
    }, [devices]);

    // actions for menu
    const handleRefresh = () => {
        setMenuVisible(false);
        // reset to initialDevices — in real app, re-fetch from API
        setDevices(initialDevices);
    };

    const handleToggleAllOff = () => {
        setMenuVisible(false);
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setDevices((prev) =>
            prev.map((d) =>
                d.name === "Refrigerator"
                    ? { ...d, isOn: true, status: "Always On" }
                    : { ...d, isOn: false, status: "Off" }
            )
        );
    };

    const handleToggleAllOn = () => {
        setMenuVisible(false);
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setDevices((prev) =>
            prev.map((d) =>
                d.name === "Refrigerator"
                    ? { ...d, isOn: true, status: "Always On" }
                    : { ...d, isOn: true, status: "On" }
            )
        );
    };

    const handleSortCycle = () => {
        setMenuVisible(false);
        setSortMode((s) => (s === "default" ? "name" : s === "name" ? "consumption" : "default"));
    };

    const handleAddDevice = () => {
        setMenuVisible(false);
        setAddModalVisible(true);
    };

    const handleSaveNewDevice = () => {
        if (!newDeviceName.trim()) {
            Alert.alert("Error", "Please enter a device name.");
            return;
        }
        if (!newDeviceRoom.trim()) {
            Alert.alert("Error", "Please enter a room name.");
            return;
        }
        if (!newDeviceConsumption.trim() || isNaN(parseInt(newDeviceConsumption))) {
            Alert.alert("Error", "Please enter a valid consumption value in watts.");
            return;
        }

        const newDevice: Device = {
            id: Date.now(),
            name: newDeviceName.trim(),
            type: newDeviceType,
            isOn: false,
            consumption: `${newDeviceConsumption}W`,
            room: newDeviceRoom.trim(),
            status: "Off",
            dailyUsage: "0 kWh",
            monthlyCost: "₱0.00",
            efficiency: 85,
            lastUsed: "Never",
            schedule: "Manual",
            alert: false,
        };

        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setDevices((prev) => [...prev, newDevice]);
        
        // Reset form
        setNewDeviceName("");
        setNewDeviceRoom("");
        setNewDeviceType("lights");
        setNewDeviceConsumption("");
        setAddModalVisible(false);
        
        Alert.alert("Success", `${newDevice.name} has been added!`);
    };

    const handleSelectRoomFilter = (room: string | null) => {
        setFilterRoom(room);
        setFilterMenuOpen(false);
        setMenuVisible(false);
    };

    // filtered + sorted list used for rendering and stats
    const displayedDevices = useMemo(() => {
        let list = devices.slice();

        if (filterRoom) {
            list = list.filter((d) => d.room === filterRoom);
        }

        if (sortMode === "name") {
            list.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortMode === "consumption") {
            // consumption like "1200W" — parse number and sort desc
            list.sort((a, b) => parseInt(b.consumption) - parseInt(a.consumption));
        }

        return list;
    }, [devices, filterRoom, sortMode]);

    const totalConsumption = displayedDevices
        .filter((d) => d.isOn)
        .reduce((sum, d) => sum + parseInt(d.consumption), 0);

    return (
        <Pressable style={{ flex: 1, backgroundColor: colors.bg }} onPress={() => { if (menuVisible) setMenuVisible(false); }}>
            <ScrollView
                style={[styles.container, { paddingBottom: insets.bottom + 20, backgroundColor: colors.bg }]}
                showsVerticalScrollIndicator={false}
            >
                {/* HEADER */}
                <View style={styles.headerRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Smart Devices</Text>
                        <Text style={[styles.headerSubtitle, { color: colors.subtext }]}>Control your connected devices</Text>
                    </View>

                    {/* settings - toggles dropdown */}
                    <View style={{ justifyContent: "center" }}>
                        <TouchableOpacity
                            onPress={() => {
                                setMenuVisible((v) => !v);
                                // close filter submenu when toggling menu
                                setFilterMenuOpen(false);
                            }}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Feather name="settings" size={20} color={colors.subtext} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* CURRENT USAGE CARD */}
                <View style={[styles.usageCard, { backgroundColor: colors.card }]}>
                    <View style={styles.usageLeft}>
                        <View style={[styles.usageIcon, { backgroundColor: colors.iconBg }]}>
                            <Feather name="zap" size={22} color="#3b82f6" />
                        </View>
                        <View>
                            <Text style={[styles.usageLabel, { color: colors.text }]}>Current Usage</Text>
                            <Text style={[styles.usageHint, { color: colors.subtext }]}>Active devices</Text>
                        </View>
                    </View>

                    <View style={styles.alignEnd}>
                        <Text style={[styles.usageValue, { color: colors.text }]}>{totalConsumption}W</Text>
                        <Text style={[styles.usageHint, { color: colors.subtext }]}>
                            {displayedDevices.filter((d) => d.isOn).length} devices on
                        </Text>
                    </View>
                </View>

                {/* LIST HEADER */}
                <View style={styles.devicesHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>All Devices</Text>
                    {/* empty space replaced by settings above */}
                    <View style={{ width: 20 }} />
                </View>

                {/* Dropdown menu (absolute top-right) */}
                {menuVisible && (
                    <View style={[styles.menuWrapper, { top: insets.top + 56, right: 16 }]}>
                        <View style={[styles.menu, { backgroundColor: colors.menu }]}>
                            <TouchableOpacity style={styles.menuItem} onPress={handleRefresh}>
                                <Text style={[styles.menuText, { color: colors.text }]}>Refresh</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={handleSortCycle}>
                                <Text style={[styles.menuText, { color: colors.text }]}>Sort: {sortMode === "default" ? "Default" : sortMode === "name" ? "Name" : "Consumption"}</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => { setFilterMenuOpen((s) => !s); }}
                            >
                                <Text style={[styles.menuText, { color: colors.text }]}>{filterRoom ? `Filter: ${filterRoom}` : "Filter by room"}</Text>
                            </TouchableOpacity>

                            {filterMenuOpen && (
                                <View style={[styles.subMenu, { backgroundColor: colors.subMenu, borderTopColor: colors.border }]}>
                                    <TouchableOpacity style={styles.menuItem} onPress={() => handleSelectRoomFilter(null)}>
                                        <Text style={[styles.menuText, { color: colors.text }]}>All rooms</Text>
                                    </TouchableOpacity>
                                    {rooms.map((r) => (
                                        <TouchableOpacity key={r} style={styles.menuItem} onPress={() => handleSelectRoomFilter(r)}>
                                            <Text style={[styles.menuText, { color: colors.text }]}>{r}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            <TouchableOpacity style={styles.menuItem} onPress={handleToggleAllOff}>
                                <Text style={[styles.menuText, { color: colors.text }]}>Toggle all off (keep fridge)</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={handleToggleAllOn}>
                                <Text style={[styles.menuText, { color: colors.text }]}>Turn all on</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.menuItem} onPress={handleAddDevice}>
                                <Text style={[styles.menuText, { color: "#0ea5a4" }]}>Add device</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* DEVICE CARDS */}
                {displayedDevices.map((device) => {
                    const iconName = deviceIcons[device.type];
                    const isExpanded = expandedDevice === device.id;
                    const usageColor = getUsageColor(device.consumption);

                    return (
                        <View key={device.id} style={[styles.deviceCard, { backgroundColor: colors.card }]}>
                            {/* Usage Color Indicator Strip */}
                            <View style={[styles.usageStrip, { backgroundColor: usageColor.color }]} />
                            
                            {/* TOP ROW */}
                            <View style={styles.deviceRow}>
                                {/* ICON */}
                                <View
                                    style={[
                                        styles.deviceIcon,
                                        { backgroundColor: device.isOn ? colors.iconBg : colors.iconBgOff },
                                    ]}
                                >
                                    <Feather name={iconName} size={22} color="#3b82f6" />
                                    {device.alert && <View style={styles.alertDot} />}
                                </View>

                                {/* TEXT & META */}
                                <View style={styles.deviceInfo}>
                                    <Text style={[styles.deviceName, { color: colors.text }]}>{device.name}</Text>

                                    <View style={styles.metaRow}>
                                        <Text style={[styles.roomText, { color: colors.subtext }]}>{device.room}</Text>

                                        <View
                                            style={[
                                                styles.badge,
                                                device.isOn ? styles.badgeOn : styles.badgeOff,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.badgeText,
                                                    device.isOn ? styles.badgeTextOn : styles.badgeTextOff,
                                                ]}
                                            >
                                                {device.status}
                                            </Text>
                                        </View>

                                        {/* Usage Level Badge */}
                                        <View style={[styles.usageBadge, { backgroundColor: isDarkMode ? usageColor.color + "40" : usageColor.bg }]}>
                                            <View style={[styles.usageDot, { backgroundColor: usageColor.color }]} />
                                            <Text style={[styles.usageBadgeText, { color: usageColor.color }]}>{usageColor.label}</Text>
                                        </View>

                                        {device.alert && (
                                            <View style={styles.badgeAlert}>
                                                <Feather
                                                    name="alert-triangle"
                                                    size={12}
                                                    color="white"
                                                />
                                                <Text style={styles.alertText}>Alert</Text>
                                            </View>
                                        )}
                                    </View>

                                    {/* USAGE + BAR */}
                                    <View style={styles.usageRow}>
                                        <Text style={[styles.consumption, { color: colors.subtext }]}>
                                            {device.consumption} • {device.dailyUsage}
                                        </Text>

                                        <View style={styles.progressRow}>
                                            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                                                <View
                                                    style={[
                                                        styles.progressFill,
                                                        { width: `${device.efficiency}%` },
                                                    ]}
                                                />
                                            </View>
                                            <Text style={[styles.progressLabel, { color: colors.subtext }]}>
                                                {device.efficiency}%
                                            </Text>
                                        </View>
                                    </View>
                                </View>

                                {/* SWITCH + EXPAND */}
                                <View style={styles.rightControls}>
                                    <Switch
                                        value={device.isOn}
                                        onValueChange={() => toggleDevice(device.id)}
                                        disabled={device.name === "Refrigerator"}
                                    />
                                    <TouchableOpacity
                                        onPress={() =>
                                            setExpandedDevice(isExpanded ? null : device.id)
                                        }
                                    >
                                        <Feather
                                            name={isExpanded ? "chevron-down" : "chevron-right"}
                                            size={20}
                                            color={colors.subtext}
                                            style={{ marginLeft: 6 }}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* EXPANDED DETAILS */}
                            {isExpanded && (
                                <View style={[styles.expandBox, { borderTopColor: colors.border }]}>
                                    <View style={styles.expandRow}>
                                        <View style={styles.expandItem}>
                                            <Text style={[styles.expandLabel, { color: colors.subtext }]}>Monthly Cost</Text>
                                            <Text style={[styles.expandValue, { color: colors.text }]}>
                                                {device.monthlyCost}
                                            </Text>
                                        </View>

                                        <View style={styles.expandItem}>
                                            <Text style={[styles.expandLabel, { color: colors.subtext }]}>Last Used</Text>
                                            <Text style={[styles.expandValue, { color: colors.text }]}>
                                                {device.lastUsed}
                                            </Text>
                                        </View>
                                    </View>

                                    <View style={styles.expandRow}>
                                        <View style={styles.expandItem}>
                                            <Text style={[styles.expandLabel, { color: colors.subtext }]}>Schedule</Text>
                                            <Text style={[styles.expandValue, { color: colors.text }]}>
                                                {device.schedule}
                                            </Text>
                                        </View>

                                        <View style={styles.expandItem}>
                                            <Text style={[styles.expandLabel, { color: colors.subtext }]}>Efficiency</Text>
                                            <View style={styles.progressRow}>
                                                <View style={[styles.progressBarBig, { backgroundColor: colors.border }]}>
                                                    <View
                                                        style={[
                                                            styles.progressFill,
                                                            { width: `${device.efficiency}%` },
                                                        ]}
                                                    />
                                                </View>
                                                <Text style={[styles.expandValue, { color: colors.text }]}>
                                                    {device.efficiency}%
                                                </Text>
                                            </View>
                                        </View>
                                    </View>

                                    {device.alert && (
                                        <View style={[styles.alertBox, { backgroundColor: isDarkMode ? "#7f1d1d" : "#FEE2E2" }]}>
                                            <Feather
                                                name="alert-triangle"
                                                size={16}
                                                color="#ef4444"
                                            />
                                            <Text style={[styles.alertMessage, { color: isDarkMode ? "#fecaca" : "#991b1b" }]}>
                                                High energy usage detected.
                                            </Text>
                                        </View>
                                    )}
                                </View>
                            )}
                        </View>
                    );
                })}
                {/* Add Device Button */}
                <TouchableOpacity
                    style={styles.addDeviceBtn}
                    onPress={() => setAddModalVisible(true)}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={["#06b6d4", "#10b981"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.addDeviceBtnGradient}
                    >
                        <Feather name="plus" size={20} color="#fff" />
                        <Text style={styles.addDeviceBtnText}>Add New Device</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </ScrollView>

            {/* Add Device Modal */}
            <Modal
                visible={addModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setAddModalVisible(false)}
            >
                <Pressable 
                    style={styles.modalOverlay} 
                    onPress={() => setAddModalVisible(false)}
                >
                    <Pressable style={[styles.modalContainer, { backgroundColor: colors.modalBg }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>Add New Device</Text>
                            <TouchableOpacity onPress={() => setAddModalVisible(false)}>
                                <Feather name="x" size={24} color={colors.subtext} />
                            </TouchableOpacity>
                        </View>

                        {/* Device Name */}
                        <Text style={[styles.inputLabel, { color: colors.text }]}>Device Name</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                            placeholder="e.g., Bedroom Lamp"
                            placeholderTextColor={colors.subtext}
                            value={newDeviceName}
                            onChangeText={setNewDeviceName}
                        />

                        {/* Room */}
                        <Text style={[styles.inputLabel, { color: colors.text }]}>Room</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                            placeholder="e.g., Bedroom"
                            placeholderTextColor={colors.subtext}
                            value={newDeviceRoom}
                            onChangeText={setNewDeviceRoom}
                        />

                        {/* Consumption */}
                        <Text style={[styles.inputLabel, { color: colors.text }]}>Power Consumption (Watts)</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                            placeholder="e.g., 60"
                            placeholderTextColor={colors.subtext}
                            value={newDeviceConsumption}
                            onChangeText={setNewDeviceConsumption}
                            keyboardType="numeric"
                        />

                        {/* Device Type */}
                        <Text style={[styles.inputLabel, { color: colors.text }]}>Device Type</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeSelector}>
                            {(Object.keys(deviceIcons) as DeviceType[]).map((type) => (
                                <TouchableOpacity
                                    key={type}
                                    style={[
                                        styles.typeOption,
                                        { backgroundColor: colors.inputBg, borderColor: colors.border },
                                        newDeviceType === type && styles.typeOptionActive,
                                    ]}
                                    onPress={() => setNewDeviceType(type)}
                                >
                                    <Feather 
                                        name={deviceIcons[type]} 
                                        size={20} 
                                        color={newDeviceType === type ? "#fff" : colors.subtext} 
                                    />
                                    <Text style={[
                                        styles.typeOptionText,
                                        { color: newDeviceType === type ? "#fff" : colors.subtext }
                                    ]}>
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Buttons */}
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.cancelBtn, { borderColor: colors.border }]}
                                onPress={() => setAddModalVisible(false)}
                            >
                                <Text style={[styles.cancelBtnText, { color: colors.text }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalBtn, styles.saveBtn]}
                                onPress={handleSaveNewDevice}
                            >
                                <LinearGradient
                                    colors={["#06b6d4", "#10b981"]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.saveBtnGradient}
                                >
                                    <Text style={styles.saveBtnText}>Add Device</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </Pressable>
                </Pressable>
            </Modal>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#F7F9FC", padding: 16 },

    headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 2 },

    headerTitle: {
        fontSize: 28,
        fontWeight: "700",
        color: "#111",
        marginBottom: 2,
    },
    headerSubtitle: {
        fontSize: 14,
        color: "#6b7280",
        marginBottom: 16,
    },

    // ---------- CURRENT USAGE CARD ----------
    usageCard: {
        backgroundColor: "#fff",
        padding: 18,
        borderRadius: 18,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 16,
        elevation: 3,
    },
    usageLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
    usageIcon: {
        backgroundColor: "#E4EEFF",
        width: 42,
        height: 42,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    usageLabel: { fontSize: 15, fontWeight: "600", color: "#111" },
    usageHint: { fontSize: 12, color: "#6b7280" },
    usageValue: { fontSize: 20, fontWeight: "700", color: "#111" },
    alignEnd: { alignItems: "flex-end" },

    // ---------- LIST HEADER ----------
    devicesHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
        marginTop: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111",
    },

    // ---------- DEVICE CARD ----------
    deviceCard: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        elevation: 2,
    },

    deviceRow: { flexDirection: "row", alignItems: "center" },

    deviceIcon: {
        width: 52,
        height: 52,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
        position: "relative",
    },
    deviceIconOn: { backgroundColor: "#E6F0FF" },
    deviceIconOff: { backgroundColor: "#E5E7EB" },

    alertDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#ef4444",
        position: "absolute",
        right: -2,
        top: -2,
    },

    deviceInfo: { flex: 1 },

    deviceName: { fontSize: 16, fontWeight: "600", color: "#111" },

    metaRow: { flexDirection: "row", alignItems: "center", marginTop: 6 },

    roomText: { fontSize: 12, color: "#6b7280", marginRight: 6 },

    badge: {
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
        marginRight: 6,
    },
    badgeOn: { backgroundColor: "#3b82f6" },
    badgeOff: { backgroundColor: "#E5E7EB" },
    badgeText: { fontSize: 10, fontWeight: "600" },
    badgeTextOn: { color: "#fff" },
    badgeTextOff: { color: "#6b7280" },

    badgeAlert: {
        flexDirection: "row",
        backgroundColor: "#ef4444",
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 6,
        alignItems: "center",
    },
    alertText: { fontSize: 10, color: "#fff", marginLeft: 2 },

    usageRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 6,
    },

    consumption: { fontSize: 11, color: "#6b7280", marginRight: 6 },

    progressRow: { flexDirection: "row", alignItems: "center" },

    progressBar: {
        width: 70,
        height: 6,
        backgroundColor: "#E5E7EB",
        borderRadius: 4,
        marginRight: 6,
    },

    progressFill: {
        height: "100%",
        backgroundColor: "#3b82f6",
        borderRadius: 4,
    },

    progressLabel: { fontSize: 11, color: "#6b7280" },

    // RIGHT SIDE (SWITCH + EXPAND ICON)
    rightControls: {
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 10,
    },

    // EXPANDED VIEW
    expandBox: {
        borderTopWidth: 1,
        borderTopColor: "#E5E7EB",
        marginTop: 12,
        paddingTop: 12,
    },

    expandRow: {
        flexDirection: "row",
        marginBottom: 12,
    },

    expandItem: { flex: 1 },

    expandLabel: { fontSize: 12, color: "#6b7280" },

    expandValue: {
        fontSize: 14,
        color: "#111",
        fontWeight: "600",
    },

    progressBarBig: {
        width: 90,
        height: 8,
        backgroundColor: "#E5E7EB",
        borderRadius: 5,
        marginRight: 6,
    },

    alertBox: {
        flexDirection: "row",
        backgroundColor: "#FEE2E2",
        padding: 10,
        borderRadius: 10,
        marginTop: 6,
        alignItems: "center",
    },

    alertMessage: {
        marginLeft: 8,
        fontSize: 12,
        color: "#991b1b",
        flex: 1,
    },

    // Dropdown menu styles
    menuWrapper: {
        position: "absolute",
        zIndex: 40,
    },
    menu: {
        width: 200,
        backgroundColor: "#fff",
        borderRadius: 10,
        paddingVertical: 6,
        elevation: 6,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowRadius: 10,
        overflow: "hidden",
    },
    menuItem: {
        paddingVertical: 10,
        paddingHorizontal: 14,
    },
    menuText: {
        fontSize: 14,
        color: "#111",
    },
    subMenu: {
        borderTopWidth: 1,
        borderTopColor: "#eef2f6",
        backgroundColor: "#fafafa",
    },

    // Usage color indicator styles
    usageStrip: {
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        borderTopLeftRadius: 16,
        borderBottomLeftRadius: 16,
    },
    usageBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
        marginLeft: 4,
    },
    usageDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 4,
    },
    usageBadgeText: {
        fontSize: 10,
        fontWeight: "600",
    },

    // Add Device Button
    addDeviceBtn: {
        marginTop: 8,
        marginBottom: 20,
        borderRadius: 14,
        overflow: "hidden",
    },
    addDeviceBtnGradient: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 16,
        gap: 8,
    },
    addDeviceBtnText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },

    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    modalContainer: {
        width: "100%",
        maxWidth: 400,
        borderRadius: 20,
        padding: 24,
        maxHeight: "90%",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "700",
    },
    inputLabel: {
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 6,
        marginTop: 12,
    },
    input: {
        height: 48,
        borderRadius: 12,
        paddingHorizontal: 14,
        fontSize: 15,
        borderWidth: 1,
    },
    typeSelector: {
        marginTop: 8,
        marginBottom: 16,
    },
    typeOption: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 12,
        marginRight: 10,
        borderWidth: 1,
        gap: 6,
    },
    typeOptionActive: {
        backgroundColor: "#10b981",
        borderColor: "#10b981",
    },
    typeOptionText: {
        fontSize: 12,
        fontWeight: "500",
    },
    modalButtons: {
        flexDirection: "row",
        gap: 12,
        marginTop: 20,
    },
    modalBtn: {
        flex: 1,
        borderRadius: 12,
        overflow: "hidden",
    },
    cancelBtn: {
        borderWidth: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingVertical: 14,
    },
    cancelBtnText: {
        fontSize: 15,
        fontWeight: "600",
    },
    saveBtn: {
        overflow: "hidden",
    },
    saveBtnGradient: {
        paddingVertical: 14,
        alignItems: "center",
        justifyContent: "center",
    },
    saveBtnText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "600",
    },
});
