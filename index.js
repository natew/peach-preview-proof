import React, { useEffect, useState } from 'react'
import { registerRootComponent } from 'expo'
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'
import Storage from '@react-native-async-storage/async-storage'
import { Screen, ScreenContainer } from 'react-native-screens'
import { useKeepAwake } from 'expo-keep-awake'
import { getLinkingURL } from 'expo-linking'
import { isAvailableAsync } from 'expo-sharing'
import Constants from 'expo-constants'
import { getLoadedFonts } from 'expo-font'
import { Paths } from 'expo-file-system'
import { setAudioModeAsync } from 'expo-audio'

const trails = [
  [
    'Fern Point',
    'Coast',
    '4.8',
    105,
    require('./assets/map0.png'),
    'A quiet path through coastal ferns opens onto a shelf of dark basalt.',
  ],
  [
    'Cinder Cone',
    'Summit',
    '6.2',
    180,
    require('./assets/map1.png'),
    'Follow the ochre ridge as it rises above a bowl of copper sand.',
  ],
  [
    'Moss Basin',
    'Forest',
    '3.6',
    85,
    require('./assets/map2.png'),
    'A wide loop through a sheltered hollow carpeted in pale moss.',
  ],
  [
    'Shell Cove',
    'Coast',
    '2.4',
    55,
    require('./assets/map3.png'),
    'The trail skirts a string of small coves along the northern shore.',
  ],
  [
    'Red Bluffs',
    'Summit',
    '8.1',
    230,
    require('./assets/map4.png'),
    'The long ascent ends at a row of weathered stone pinnacles.',
  ],
  [
    'Cedar Stream',
    'Forest',
    '5.3',
    135,
    require('./assets/map5.png'),
    'A fern-lined creek winds through a stand of old cedars.',
  ],
  [
    'Tidepool Bay',
    'Coast',
    '1.9',
    40,
    require('./assets/map6.png'),
    'A short walk beside a necklace of still pools.',
  ],
  [
    'Amber Rim',
    'Summit',
    '9.2',
    290,
    require('./assets/map7.png'),
    'A high traverse crosses two saddles above a broad, open valley.',
  ],
  [
    'Mist Falls',
    'Forest',
    '3.1',
    80,
    require('./assets/map8.png'),
    'A shady descent ends in a grove below a ribbon of white water.',
  ],
]
const key = 'notebook.saved'
function Notebook() {
  useKeepAwake()
  const [tab, setTab] = useState('Explore')
  const [category, setCategory] = useState('All')
  const [active, setActive] = useState(null)
  const [saved, setSaved] = useState([1, 3])
  const [ready, setReady] = useState(false)
  const [sharing, setSharing] = useState(false)
  useEffect(() => {
    Storage.getItem(key).then((value) => {
      if (value) setSaved(JSON.parse(value))
      setReady(true)
    })
    isAvailableAsync().then(setSharing)
    setAudioModeAsync({ playsInSilentMode: false })
    const link = getLinkingURL()
    if (link?.endsWith('/saved')) setTab('Saved')
  }, [])
  function toggle(id) {
    const next = saved.includes(id) ? saved.filter((n) => n !== id) : [...saved, id]
    setSaved(next)
    Storage.setItem(key, JSON.stringify(next))
  }
  const list = trails
    .map((_, i) => i)
    .filter((id) =>
      tab === 'Saved'
        ? saved.includes(id)
        : category === 'All' || trails[id][1] === category,
    )
  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="dark-content" />
      <View style={s.heading}>
        <Text style={s.eyebrow}>ISLAND NOTEBOOK</Text>
        <Text style={s.title}>
          {active != null
            ? trails[active][0]
            : tab === 'Explore'
              ? 'Island walks'
              : tab === 'Saved'
                ? 'Walks to revisit'
                : 'Field journal'}
        </Text>
      </View>
      <ScreenContainer style={{ flex: 1 }}>
        <Screen activityState={2} style={StyleSheet.absoluteFill}>
          <ScrollView
            key={tab + category + active}
            contentContainerStyle={s.list}
            showsVerticalScrollIndicator={false}
          >
            {active == null && tab === 'Explore' && (
              <View style={s.filters}>
                {['All', 'Coast', 'Forest', 'Summit'].map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    accessibilityRole="button"
                    style={[s.pill, c === category && s.selected]}
                  >
                    <Text style={[s.small, c === category && s.white]}>{c}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            {tab === 'Journal' ? (
              <View style={s.panel}>
                <Text style={s.name}>My collection</Text>
                <Text style={s.body}>
                  {saved.length} walks ·{' '}
                  {saved.reduce((n, id) => n + Number(trails[id][2]), 0).toFixed(1)} km
                </Text>
                <Text style={s.body}>Maps stored on this device</Text>
                <Text style={s.body}>
                  {Math.round(Paths.availableDiskSpace / 1073741824)} GB available
                </Text>
                <Text style={s.body}>
                  {sharing ? 'Sharing available' : 'Offline notebook'}
                </Text>
                <Text style={s.body}>
                  Edition {Constants.expoConfig?.version || '1.0.0'} ·{' '}
                  {getLoadedFonts().length} loaded fonts
                </Text>
              </View>
            ) : (
              (active == null ? list : [active]).map((id) => {
                const [name, kind, km, mins, image, notes] = trails[id]
                const marked = saved.includes(id)
                return (
                  <View key={id} style={s.card}>
                    <Pressable
                      onPress={() => setActive(active === id ? null : id)}
                      accessibilityRole="button"
                      accessibilityLabel={name}
                    >
                      <Image
                        source={image}
                        resizeMode="cover"
                        style={[s.map, active != null && { height: 264 }]}
                      />
                      <View style={s.caption}>
                        <Text style={s.eyebrow}>{kind.toUpperCase()}</Text>
                        <Text style={s.name}>{name}</Text>
                        <Text style={s.body}>
                          {km} km · {mins} min
                        </Text>
                      </View>
                    </Pressable>
                    <Pressable
                      disabled={!ready}
                      onPress={() => toggle(id)}
                      style={s.bookmark}
                      accessibilityRole="button"
                    >
                      <Text style={s.small}>{marked ? 'Saved' : 'Save'}</Text>
                    </Pressable>
                    {active != null && (
                      <View style={s.notes}>
                        <Text style={s.body}>{notes}</Text>
                        <Pressable onPress={() => setActive(null)}>
                          <Text style={s.small}>Back to walks</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                )
              })
            )}
            {tab === 'Saved' && !saved.length && (
              <Text style={s.body}>Save a walk in Explore to see it here.</Text>
            )}
          </ScrollView>
        </Screen>
      </ScreenContainer>
      <View style={s.tabs}>
        <Pressable
          onPress={() => {
            setTab('Explore')
            setActive(null)
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === 'Explore' }}
          style={s.tab}
          accessibilityLabel="Explore"
        >
          <Text style={[s.tabText, tab === 'Explore' && s.on]}>Explore</Text>
          <View style={[s.line, tab === 'Explore' && s.selected]} />
        </Pressable>
        <Pressable
          onPress={() => {
            setTab('Saved')
            setActive(null)
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === 'Saved' }}
          style={s.tab}
          testID="saved"
          accessibilityLabel="Saved"
        >
          <Text style={[s.tabText, tab === 'Saved' && s.on]}>Saved</Text>
          <View style={[s.line, tab === 'Saved' && s.selected]} />
        </Pressable>
        <Pressable
          onPress={() => {
            setTab('Journal')
            setActive(null)
          }}
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === 'Journal' }}
          style={s.tab}
          accessibilityLabel="Journal"
        >
          <Text style={[s.tabText, tab === 'Journal' && s.on]}>Journal</Text>
          <View style={[s.line, tab === 'Journal' && s.selected]} />
        </Pressable>
      </View>
    </SafeAreaView>
  )
}
function App() {
  return (
    <SafeAreaProvider>
      <Notebook />
    </SafeAreaProvider>
  )
}
const ink = '#153e38'
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f6f5ef' },
  heading: { paddingHorizontal: 22, paddingTop: 18, paddingBottom: 15, gap: 6 },
  eyebrow: { fontWeight: '700', fontSize: 11, letterSpacing: 1.7, color: '#487268' },
  title: { fontSize: 35, letterSpacing: -1.1, fontWeight: '700', color: ink },
  list: { paddingHorizontal: 20, gap: 18, paddingBottom: 20 },
  filters: { flexDirection: 'row', gap: 8 },
  pill: {
    backgroundColor: '#e5e9df',
    borderRadius: 24,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  selected: { backgroundColor: ink },
  white: { color: '#fff' },
  small: { fontWeight: '600', fontSize: 15, color: ink },
  card: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden' },
  map: { height: 180, width: '100%' },
  caption: { padding: 17, gap: 5 },
  name: { fontSize: 23, fontWeight: '600', letterSpacing: -0.5, color: ink },
  body: { fontSize: 16, color: '#516965', lineHeight: 23 },
  bookmark: {
    position: 'absolute',
    right: 14,
    top: 14,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 22,
    backgroundColor: '#fff',
  },
  notes: { paddingHorizontal: 17, paddingBottom: 20, gap: 18 },
  panel: { backgroundColor: '#fff', padding: 20, borderRadius: 20, gap: 14 },
  tabs: { flexDirection: 'row', paddingTop: 17, backgroundColor: '#fff' },
  tab: { flex: 1, alignItems: 'center', gap: 10, paddingBottom: 8 },
  tabText: { fontSize: 16, fontWeight: '500', color: '#657775' },
  on: { color: ink, fontWeight: '700' },
  line: { height: 3, width: 32, borderRadius: 3 },
})
registerRootComponent(App)
