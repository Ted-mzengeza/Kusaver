import { ViewStyle } from "react-native";

const Shadows: { card: ViewStyle } = {
  card: {
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },
};

export default Shadows;