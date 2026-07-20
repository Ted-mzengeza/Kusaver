import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

import Colors from "../theme/colors";
import Radius from "../theme/radius";
import Spacing from "../theme/spacing";
import Typography from "../theme/typography";

type PrimaryButtonProps = {
  title: string;
  onPress: () => void;
  color?: string;
};

export default function PrimaryButton({
  title,
  onPress,
  color = Colors.primary,
}: PrimaryButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: color }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  text: {
    color: Colors.card,
    fontSize: Typography.body,
    fontWeight: Typography.semiBold,
  },
});