import { DESIGN_TOKENS as C } from "../utils/helpers";

export default function Badge({ active }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
      background: active ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.12)",
      color: active ? C.green : C.red,
    }}>{active ? "Aktif" : "Nonaktif"}</span>
  );
}
