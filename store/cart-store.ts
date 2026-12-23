import { CartItem, ProductParams } from "@/shared.types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export function buildCartKey(
  id: string,
  size?: string | null,
  color?: string | null,
): string {
  return `${id}::${size ?? ""}::${color ?? ""}`;
}

interface AddItemOptions {
  size?: string;
  color?: string;
  quantity?: number;
}

interface CartStoreParams {
  items: CartItem[];
  addItem: (item: ProductParams, options?: AddItemOptions) => void;
  decreaseQty: (cartKey: string) => void;
  increaseQty: (cartKey: string) => void;
  removeItem: (cartKey: string) => void;
  clearCartItems: () => void;
}

export const cartStore = create<CartStoreParams>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item, options) =>
        set((state) => {
          const selectedSize = options?.size;
          const selectedColor = options?.color;
          const addQty = Math.max(1, options?.quantity ?? 1);
          const stockQuantity = item.quantity;
          const cartKey = buildCartKey(item.id, selectedSize, selectedColor);

          const existing = state.items.find((i) => i.cartKey === cartKey);

          if (existing) {
            const maxQty = existing.stockQuantity ?? stockQuantity;
            return {
              items: state.items.map((eachItem) =>
                eachItem.cartKey === cartKey
                  ? {
                      ...eachItem,
                      quantity:
                        maxQty > 0
                          ? Math.min(eachItem.quantity + addQty, maxQty)
                          : eachItem.quantity + addQty,
                    }
                  : eachItem,
              ),
            };
          }

          return {
            items: [
              ...state.items,
              {
                ...item,
                cartKey,
                selectedSize,
                selectedColor,
                stockQuantity,
                quantity:
                  stockQuantity > 0
                    ? Math.min(addQty, stockQuantity)
                    : addQty,
              },
            ],
          };
        }),
      decreaseQty: (cartKey: string) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.cartKey === cartKey
                ? { ...item, quantity: item.quantity - 1 }
                : item,
            )
            .filter((item) => item.quantity > 0),
        })),
      increaseQty: (cartKey: string) =>
        set((state) => ({
          items: state.items.map((item) => {
            if (item.cartKey !== cartKey) return item;
            const maxQty = item.stockQuantity;
            if (typeof maxQty === "number" && maxQty > 0 && item.quantity >= maxQty) {
              return item;
            }
            return { ...item, quantity: item.quantity + 1 };
          }),
        })),
      removeItem: (cartKey: string) =>
        set((state) => ({
          items: state.items.filter((item) => item.cartKey !== cartKey),
        })),
      clearCartItems: () => set({ items: [] }),
    }),
    {
      name: "cart-storage",
      version: 2,
      migrate: (persistedState: unknown) => {
        const state = persistedState as { items?: Partial<CartItem>[] } | null;
        if (!state || !Array.isArray(state.items)) {
          return { items: [] };
        }
        return {
          items: state.items
            .filter((i): i is CartItem => Boolean(i && i.id))
            .map((i) => ({
              ...i,
              cartKey:
                i.cartKey ||
                buildCartKey(i.id, i.selectedSize, i.selectedColor),
            })),
        };
      },
    },
  ),
);
