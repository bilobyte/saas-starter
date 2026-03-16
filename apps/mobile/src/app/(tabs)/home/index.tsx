import React from "react";
import { ScrollView, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { palette } from "@/constants/theme";
import {
  FeaturedSection,
  CategoriesSection,
  HomeHeaderSection,
} from "@/screens/home/sections";
import GreetingSection from "@/screens/home/sections/greeting/index";
import PromoBannerSection from "@/screens/home/sections/promo-banner";
import ForYouSection from "@/screens/home/sections/recommended";

export default function HomeScreen() {
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    // TODO: invalidate queries
  }, []);

  return (
    <SafeAreaView
      className="flex-1 bg-surface-50 dark:bg-surface-950"
      edges={["top"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={palette.primary[500]}
          />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <HomeHeaderSection />
        <GreetingSection />
        <PromoBannerSection />
        <CategoriesSection />
        <FeaturedSection />
        <ForYouSection />
      </ScrollView>
    </SafeAreaView >
  );
}
