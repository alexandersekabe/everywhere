import React, { useState, useEffect, useCallback } from 'react';
import { Text, View, ScrollView, TouchableOpacity, ActivityIndicator, StatusBar, TextInput, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { AuthProvider, useAuth, apiFetch } from './auth';
import styles from './styles';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const typeLabel = (t) => String(t || '').replace(/_/g, ' ');
const asList = (data) => (Array.isArray(data) ? data : []);
const money = (v) => `R ${(parseFloat(v) || 0).toFixed(2)}`;

function Btn({ title, onPress, disabled, color, secondary }) {
  return (
    <TouchableOpacity
      style={[secondary ? styles.secondaryBtn : styles.searchBtn, color && { backgroundColor: color }, disabled && styles.disabledBtn]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={secondary ? styles.secondaryBtnText : styles.searchBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

function Field({ label, ...props }) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={[styles.input, props.multiline && { height: 80, textAlignVertical: 'top' }]} placeholderTextColor="#A0AEC0" autoCapitalize="none" {...props} />
    </View>
  );
}

function Toggle({ label, value, onChange }) {
  return (
    <TouchableOpacity style={[styles.customSelect, { marginTop: 8 }, value && styles.selectedOn]} onPress={() => onChange(!value)}>
      <Text style={styles.selectText}>{value ? '✅ ' : '⬜ '}{label}</Text>
    </TouchableOpacity>
  );
}

function SignInPrompt({ navigation, message }) {
  return (
    <View style={styles.centeredScreen}>
      <Text style={styles.placeholderText}>{message}</Text>
      <Btn title="Sign in / Create account" onPress={() => navigation.navigate('Auth')} />
    </View>
  );
}

// ==========================================
// EXPLORE
// ==========================================
function ExploreScreen({ navigation }) {
  const [countries, setCountries] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [towns, setTowns] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedTown, setSelectedTown] = useState(null);
  const [listings, setListings] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);
  const [activePicker, setActivePicker] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch('/locations/countries').then(d => setCountries(asList(d))).catch(e => setError(e.message));
  }, []);

  useEffect(() => {
    setProvinces([]); setTowns([]); setSelectedProvince(null); setSelectedTown(null);
    if (!selectedCountry) return;
    apiFetch(`/locations/provinces?countryId=${selectedCountry.id}`).then(d => setProvinces(asList(d))).catch(e => setError(e.message));
  }, [selectedCountry]);

  useEffect(() => {
    setTowns([]); setSelectedTown(null);
    if (!selectedProvince) return;
    apiFetch(`/locations/towns?provinceId=${selectedProvince.id}`).then(d => setTowns(asList(d))).catch(e => setError(e.message));
  }, [selectedProvince]);

  const handleSearch = useCallback(() => {
    if (!selectedTown) return;
    setLoading(true);
    setError('');
    let path = `/listings/search?townId=${selectedTown.id}`;
    if (activeTab !== 'all') path += `&type=${activeTab}`;
    apiFetch(path)
      .then(d => setListings(asList(d)))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedTown, activeTab]);

  useEffect(() => { handleSearch(); }, [activeTab]);

  const picker = (key, label, items, selected, onSelect, disabled) => (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={[styles.customSelect, disabled && styles.disabledSelect]} disabled={disabled} onPress={() => setActivePicker(activePicker === key ? null : key)}>
        <Text style={styles.selectText}>{selected ? selected.name : `Select ${label}`}</Text>
      </TouchableOpacity>
      {activePicker === key && (
        <View style={styles.drawer}>
          {items.map(i => (
            <TouchableOpacity key={i.id} style={styles.drawerItem} onPress={() => { onSelect(i); setActivePicker(null); }}>
              <Text style={styles.itemText}>{i.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.scrollBody} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.searchCard}>
        <Text style={styles.cardTitle}>Find Your Next Destination</Text>
        {picker('country', 'Country', countries, selectedCountry, setSelectedCountry, false)}
        {picker('province', 'Province', provinces, selectedProvince, setSelectedProvince, !selectedCountry)}
        {picker('town', 'Town / Township / Village', towns, selectedTown, setSelectedTown, !selectedProvince)}
        <Btn title="Explore Everywhere" onPress={handleSearch} disabled={!selectedTown} />
        {!!error && <Text style={styles.errorText}>{error}</Text>}
      </View>

      {selectedTown && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabContainer}>
          {['all', 'accommodation', 'activity', 'conference_venue'].map(tab => (
            <TouchableOpacity key={tab} style={[styles.tabBtn, activeTab === tab && styles.activeTabBtn]} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabBtnText, activeTab === tab && styles.activeTabBtnText]}>{typeLabel(tab).toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {loading && <ActivityIndicator size="large" color="#E53E3E" style={{ marginTop: 20 }} />}
      {!loading && selectedTown && listings.length === 0 && <Text style={styles.placeholderText}>No listings found here yet.</Text>}

      {!loading && listings.map(item => (
        <TouchableOpacity key={item.id} activeOpacity={0.8} onPress={() => navigation.navigate('ListingDetail', { listing: item })}>
          <View style={[styles.card, styles[`cardBorder_${item.type}`]]}>
            <View style={styles.tagBadge}><Text style={styles.tagBadgeText}>{typeLabel(item.type)}</Text></View>
            <Text style={styles.listingTitle}>{item.title}</Text>
            {item.review_count > 0 && <Text style={styles.rating}>★ {item.rating} ({item.review_count})</Text>}
            <Text style={styles.listingDesc} numberOfLines={3}>{item.description}</Text>
            <Text style={styles.directions}>📍 {item.landmark_directions}</Text>
            <View style={styles.cardFooter}>
              <Text style={styles.priceTag}>{money(item.base_price)}</Text>
              <Text style={styles.modelTag}> / {typeLabel(item.price_model)}</Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// ==========================================
// LISTING DETAIL (+ reviews, booking)
// ==========================================
const yn = (v) => (v ? 'Yes' : 'No');

function detailRows(l) {
  if (l.type === 'accommodation') return [
    ['Max guests', l.max_guests], ['Bedrooms', l.bedrooms], ['Beds', l.beds], ['Bathrooms', l.bathrooms],
    ['Solar / inverter backup', yn(l.has_solar_backup)], ['Secure parking', yn(l.has_secure_parking)],
  ];
  if (l.type === 'activity') return [
    ['Duration', l.duration_minutes ? `${l.duration_minutes} min` : null], ['Max group size', l.max_group_size],
    ['Meeting point', l.meeting_point], ['Food included', yn(l.includes_food)], ['Fitness level', l.requires_fitness_level],
  ];
  if (l.type === 'conference_venue') return [
    ['Seating capacity', l.seating_capacity], ['Projector', yn(l.has_projector)], ['Sound system', yn(l.has_sound_system)],
    ['Catering available', yn(l.has_catering_available)], ['Generator / inverter', yn(l.has_generator_or_inverter)],
  ];
  return [];
}

function ListingDetailScreen({ route, navigation }) {
  const { user, token } = useAuth();
  const [listing, setListing] = useState(route.params.listing);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { navigation.setOptions({ title: listing.title }); }, [listing.title]);

  useEffect(() => {
    apiFetch(`/listings/${listing.id}/reviews`)
      .then(d => {
        const list = asList(d);
        setReviews(list);
        const own = user && list.find(r => Number(r.user_id) === Number(user.id));
        setRating(own ? own.rating : 5);
        setComment(own ? own.comment : '');
      })
      .catch(e => setError(e.message));
  }, [listing.id, user && user.id]);

  const submitReview = async () => {
    if (!user) { navigation.navigate('Auth'); return; }
    setBusy(true);
    setError('');
    try {
      const saved = await apiFetch(`/listings/${listing.id}/reviews`, { method: 'POST', token, body: { rating, comment } });
      const next = [{ ...saved, full_name: user.fullName }, ...reviews.filter(r => Number(r.user_id) !== Number(user.id))];
      const avg = next.reduce((s, r) => s + Number(r.rating), 0) / next.length;
      setReviews(next);
      setListing({ ...listing, rating: Number(avg.toFixed(1)), review_count: next.length });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const book = async () => {
    if (!user) { navigation.navigate('Auth'); return; }
    const key = `everywhere_bookings_${user.id}`;
    const existing = JSON.parse((await AsyncStorage.getItem(key)) || '[]');
    const booking = {
      id: Date.now(),
      listingId: listing.id,
      title: listing.title,
      type: listing.type,
      price: money(listing.base_price),
      priceModel: listing.price_model,
      directions: listing.landmark_directions,
      status: 'Pending Host Confirmation',
      reference: `EV-${Math.floor(10000 + Math.random() * 89999)}`,
    };
    await AsyncStorage.setItem(key, JSON.stringify([booking, ...existing]));
    Alert.alert('Booking requested', `Reference ${booking.reference}. Find it under Bookings.`);
  };

  return (
    <ScrollView style={styles.scrollBody} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[styles.card, styles[`cardBorder_${listing.type}`]]}>
        <View style={styles.tagBadge}><Text style={styles.tagBadgeText}>{typeLabel(listing.type)}</Text></View>
        <Text style={styles.listingTitle}>{listing.title}</Text>
        {listing.review_count > 0 && <Text style={styles.rating}>★ {listing.rating} ({listing.review_count} reviews)</Text>}
        <Text style={styles.listingDesc}>{listing.description}</Text>
        <Text style={styles.directions}>📍 {listing.landmark_directions}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.priceTag}>{money(listing.base_price)}</Text>
          <Text style={styles.modelTag}> / {typeLabel(listing.price_model)}</Text>
        </View>
        <Btn title="Book now" onPress={book} />
      </View>

      <View style={styles.searchCard}>
        <Text style={styles.cardTitle}>Details</Text>
        {detailRows(listing).filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => (
          <View key={k} style={styles.detailRow}><Text style={styles.detailKey}>{k}</Text><Text style={styles.detailVal}>{String(v)}</Text></View>
        ))}
      </View>

      <View style={[styles.searchCard, { marginTop: 16 }]}>
        <Text style={styles.cardTitle}>Reviews</Text>
        {reviews.length === 0 && <Text style={styles.headerSubtitle}>No reviews yet.</Text>}
        {reviews.map(r => (
          <View key={r.id} style={styles.review}>
            <Text style={styles.reviewName}>{r.full_name}  <Text style={styles.rating}>{'★'.repeat(r.rating)}</Text></Text>
            <Text style={styles.reviewText}>{r.comment}</Text>
          </View>
        ))}

        <Text style={styles.label}>{user ? 'Your review' : 'Sign in to leave a review'}</Text>
        {user && (
          <>
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map(n => (
                <TouchableOpacity key={n} onPress={() => setRating(n)}>
                  <Text style={[styles.star, n <= rating && styles.starOn]}>★</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={[styles.input, { height: 80, textAlignVertical: 'top' }]} multiline value={comment} onChangeText={setComment} placeholder="Share your experience (min 5 characters)" placeholderTextColor="#A0AEC0" />
          </>
        )}
        {!!error && <Text style={styles.errorText}>{error}</Text>}
        <Btn title={user ? (busy ? 'Saving...' : 'Save review') : 'Sign in'} onPress={submitReview} disabled={busy} />
      </View>
    </ScrollView>
  );
}

// ==========================================
// BOOKINGS
// ==========================================
function BookingsScreen({ navigation }) {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const key = user ? `everywhere_bookings_${user.id}` : null;

  useFocusEffect(useCallback(() => {
    if (!key) { setBookings([]); return; }
    AsyncStorage.getItem(key).then(v => setBookings(JSON.parse(v || '[]')));
  }, [key]));

  if (!user) return <SignInPrompt navigation={navigation} message="Sign in to see and manage your bookings." />;

  const cancel = async (id) => {
    const next = bookings.filter(b => b.id !== id);
    setBookings(next);
    await AsyncStorage.setItem(key, JSON.stringify(next));
  };

  return (
    <ScrollView style={styles.scrollBody} contentContainerStyle={{ paddingBottom: 40 }}>
      <Text style={styles.cardTitle}>My Itineraries & Bookings</Text>
      {bookings.length === 0 ? (
        <Text style={styles.placeholderText}>📅 No bookings yet. Open a listing and tap “Book now”.</Text>
      ) : bookings.map(item => (
        <View key={item.id} style={[styles.card, styles[`cardBorder_${item.type}`]]}>
          <View style={[styles.tagBadge, { backgroundColor: '#DD6B20' }]}><Text style={styles.tagBadgeText}>{item.status}</Text></View>
          <Text style={styles.listingTitle}>{item.title}</Text>
          <Text style={styles.directions}>📍 {item.directions}</Text>
          <Text style={{ fontSize: 11, color: '#A0AEC0', marginTop: 4 }}>Ref: {item.reference}</Text>
          <View style={styles.cardFooter}>
            <Text style={styles.priceTag}>{item.price}</Text>
            <TouchableOpacity style={[styles.tabBtn, { marginLeft: 'auto', backgroundColor: '#FFF5F5', borderColor: '#FEB2B2' }]} onPress={() => cancel(item.id)}>
              <Text style={[styles.tabBtnText, { color: '#E53E3E' }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

// ==========================================
// HOST HUB (create + manage listings)
// ==========================================
const emptyForm = {
  title: '', description: '', basePrice: '', landmark: '',
  maxGuests: '2', bedrooms: '1', beds: '2', bathrooms: '1', solar: true, parking: true,
  seats: '30', projector: true, sound: true, catering: true, power: true,
  minutes: '120', group: '10', meeting: '', food: false, fitness: 'Easy',
};

function HostScreen({ navigation }) {
  const { user, token } = useAuth();
  const [formType, setFormType] = useState('accommodation');
  const [f, setF] = useState(emptyForm);
  const [mine, setMine] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (v) => setF(p => ({ ...p, [k]: v }));

  const loadMine = useCallback(() => {
    if (!token) return;
    apiFetch('/host/my-listings', { token }).then(d => setMine(asList(d))).catch(e => setError(e.message));
  }, [token]);

  useFocusEffect(loadMine);

  if (!user) return <SignInPrompt navigation={navigation} message="Sign in to list your offering and manage your listings." />;

  const num = (v) => Number(v) || 0;
  const submit = async () => {
    setBusy(true);
    setError('');
    const details = {
      accommodation: { maxGuests: num(f.maxGuests), bedrooms: num(f.bedrooms), beds: num(f.beds), bathrooms: num(f.bathrooms), solar: f.solar, parking: f.parking },
      conference_venue: { seats: num(f.seats), projector: f.projector, sound: f.sound, catering: f.catering, power: f.power },
      activity: { minutes: num(f.minutes), group: num(f.group), meeting: f.meeting, food: f.food, fitness: f.fitness },
    };
    try {
      await apiFetch('/host/listings', {
        method: 'POST', token,
        body: { title: f.title, description: f.description, type: formType, basePrice: num(f.basePrice), landmark: f.landmark, details: details[formType] },
      });
      setF(emptyForm);
      Alert.alert('Listing published', `"${f.title}" is now live.`);
      loadMine();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = (item) => {
    Alert.alert('Delete listing', `Delete "${item.title}"?`, [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => apiFetch(`/host/listings/${item.id}`, { method: 'DELETE', token }).then(loadMine).catch(e => setError(e.message)),
      },
    ]);
  };

  const priceUnit = formType === 'accommodation' ? 'per night' : formType === 'conference_venue' ? 'per day' : 'per person';

  return (
    <ScrollView style={styles.scrollBody} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <View style={styles.searchCard}>
        <Text style={styles.cardTitle}>List a New Offering</Text>
        <View style={[styles.row, { marginVertical: 8 }]}>
          {['accommodation', 'activity', 'conference_venue'].map(type => (
            <TouchableOpacity key={type} style={[styles.tabBtn, formType === type && styles.activeTabBtn, { flex: 1, marginRight: 0 }]} onPress={() => setFormType(type)}>
              <Text style={[styles.tabBtnText, formType === type && styles.activeTabBtnText, { textAlign: 'center' }]}>{typeLabel(type).toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Field label="Title" value={f.title} onChangeText={set('title')} placeholder="e.g., Cozy Rondavel" autoCapitalize="sentences" />
        <Field label="Description" value={f.description} onChangeText={set('description')} multiline placeholder="What makes your offering unique?" autoCapitalize="sentences" />
        <Field label="Landmark Directions" value={f.landmark} onChangeText={set('landmark')} placeholder="e.g., Next to the old church, blue gate" autoCapitalize="sentences" />
        <Field label={`Base Price (ZAR, ${priceUnit})`} value={f.basePrice} onChangeText={set('basePrice')} keyboardType="numeric" placeholder="0" />

        {formType === 'accommodation' && (
          <>
            <Field label="Max guests" value={f.maxGuests} onChangeText={set('maxGuests')} keyboardType="numeric" />
            <Field label="Bedrooms" value={f.bedrooms} onChangeText={set('bedrooms')} keyboardType="numeric" />
            <Field label="Beds" value={f.beds} onChangeText={set('beds')} keyboardType="numeric" />
            <Field label="Bathrooms" value={f.bathrooms} onChangeText={set('bathrooms')} keyboardType="numeric" />
            <Toggle label="Solar / inverter backup" value={f.solar} onChange={set('solar')} />
            <Toggle label="Secure parking" value={f.parking} onChange={set('parking')} />
          </>
        )}
        {formType === 'conference_venue' && (
          <>
            <Field label="Seating capacity" value={f.seats} onChangeText={set('seats')} keyboardType="numeric" />
            <Toggle label="Projector" value={f.projector} onChange={set('projector')} />
            <Toggle label="Sound system" value={f.sound} onChange={set('sound')} />
            <Toggle label="Catering available" value={f.catering} onChange={set('catering')} />
            <Toggle label="Generator / inverter" value={f.power} onChange={set('power')} />
          </>
        )}
        {formType === 'activity' && (
          <>
            <Field label="Duration (minutes)" value={f.minutes} onChangeText={set('minutes')} keyboardType="numeric" />
            <Field label="Max group size" value={f.group} onChangeText={set('group')} keyboardType="numeric" />
            <Field label="Meeting point" value={f.meeting} onChangeText={set('meeting')} autoCapitalize="sentences" />
            <Toggle label="Food included" value={f.food} onChange={set('food')} />
            <Text style={styles.label}>Fitness level</Text>
            <View style={styles.row}>
              {['Easy', 'Moderate', 'Challenging'].map(l => (
                <TouchableOpacity key={l} style={[styles.tabBtn, f.fitness === l && styles.activeTabBtn, { marginRight: 0 }]} onPress={() => set('fitness')(l)}>
                  <Text style={[styles.tabBtnText, f.fitness === l && styles.activeTabBtnText]}>{l}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {!!error && <Text style={styles.errorText}>{error}</Text>}
        <Btn title={busy ? 'Publishing...' : 'Publish Listing'} color="#319795" onPress={submit} disabled={busy || !f.title || !f.description || !f.basePrice} />
      </View>

      <Text style={[styles.cardTitle, { marginTop: 24 }]}>My Listings</Text>
      {mine.length === 0 && <Text style={styles.placeholderText}>You haven't listed anything yet.</Text>}
      {mine.map(item => (
        <View key={item.id} style={[styles.card, styles[`cardBorder_${item.type}`]]}>
          <View style={styles.tagBadge}><Text style={styles.tagBadgeText}>{typeLabel(item.type)}</Text></View>
          <Text style={styles.listingTitle}>{item.title}</Text>
          <View style={styles.cardFooter}>
            <Text style={styles.priceTag}>{money(item.base_price)}</Text>
            <TouchableOpacity style={[styles.tabBtn, { marginLeft: 'auto', backgroundColor: '#FFF5F5', borderColor: '#FEB2B2' }]} onPress={() => remove(item)}>
              <Text style={[styles.tabBtnText, { color: '#E53E3E' }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

// ==========================================
// ACCOUNT + AUTH
// ==========================================
function AccountScreen({ navigation }) {
  const { user, signOut } = useAuth();
  if (!user) return <SignInPrompt navigation={navigation} message="You're browsing as a guest." />;
  return (
    <View style={styles.scrollBody}>
      <View style={styles.searchCard}>
        <Text style={styles.cardTitle}>{user.fullName}</Text>
        <Text style={styles.headerSubtitle}>{user.email}</Text>
        <Text style={styles.headerSubtitle}>Role: {user.role}</Text>
        <Btn title="Sign out" secondary onPress={signOut} />
      </View>
    </View>
  );
}

function AuthScreen({ navigation }) {
  const { authenticate } = useAuth();
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await authenticate(mode, { email, password, ...(mode === 'register' ? { fullName } : {}) });
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.scrollBody} keyboardShouldPersistTaps="handled">
      <View style={styles.searchCard}>
        <Text style={styles.cardTitle}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</Text>
        {mode === 'register' && <Field label="Full name" value={fullName} onChangeText={setFullName} autoCapitalize="words" />}
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCorrect={false} />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry />
        {!!error && <Text style={styles.errorText}>{error}</Text>}
        <Btn title={busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'} onPress={submit} disabled={busy} />
        <Btn secondary title={mode === 'login' ? 'New here? Create an account' : 'Have an account? Sign in'} onPress={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} />
      </View>
    </ScrollView>
  );
}

// ==========================================
// NAVIGATION
// ==========================================
function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#E53E3E',
        tabBarInactiveTintColor: '#718096',
        tabBarStyle: { backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#E2E8F0', height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="Host Hub" component={HostScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { ready } = useAuth();
  if (!ready) return <View style={styles.centeredScreen}><ActivityIndicator size="large" color="#E53E3E" /></View>;
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#1A202C' }, headerTintColor: 'white' }}>
        <Stack.Screen name="Main" component={Tabs} options={{ headerTitle: () => <Text style={styles.headerTitle}>everywhere<Text style={styles.brandRed}>.com</Text></Text>, headerTitleAlign: 'center' }} />
        <Stack.Screen name="ListingDetail" component={ListingDetailScreen} options={{ title: 'Listing' }} />
        <Stack.Screen name="Auth" component={AuthScreen} options={{ title: 'Account', presentation: 'modal' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <StatusBar barStyle="light-content" backgroundColor="#1A202C" />
        <AuthProvider>
          <Root />
        </AuthProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
