import { useAuthStore } from "@/store/auth.store";

// The second tab's name by company type: customers post loads (My Shipments),
// carriers post trucks (My Trucks), combo companies post both (My Posts)
const useShipmentsTitleKey = () => {
  const companyType = useAuthStore((s) => s.user?.companyType);
  if (companyType === "carrier") return "tabs.myTrucks";
  if (companyType === "combo") return "tabs.myPosts";
  return "tabs.myShipments";
};

export default useShipmentsTitleKey;
