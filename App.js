import React, { useState, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { C } from './src/theme';
import CategoriesScreen from './src/screens/CategoriesScreen';
import ItemsScreen from './src/screens/ItemsScreen';
import ItemDetailScreen from './src/screens/ItemDetailScreen';
import ItemFormScreen from './src/screens/ItemFormScreen';

// Einfache Navigation über einen Stack. Es wird nur der oberste Screen gerendert,
// beim Zurückgehen lädt sich der darunterliegende Screen daher neu.
export default function App() {
  const [stack, setStack] = useState([{ name: 'categories' }]);
  const nav = {
    push: (screen) => setStack((st) => [...st, screen]),
    pop: () => setStack((st) => (st.length > 1 ? st.slice(0, -1) : st)),
    replace: (screen) => setStack((st) => [...st.slice(0, -1), screen]),
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.length > 1) {
        nav.pop();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [stack.length]);

  const top = stack[stack.length - 1];
  const screens = {
    categories: CategoriesScreen,
    items: ItemsScreen,
    detail: ItemDetailScreen,
    form: ItemFormScreen,
  };
  const Screen = screens[top.name];

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={C.primary} />
      <SafeAreaView style={{ flex: 1, backgroundColor: C.primary }}>
        <Screen key={stack.length + top.name} nav={nav} {...top.params} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
