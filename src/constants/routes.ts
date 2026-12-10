export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  catalogue: "/catalogue",
  category: (slug: string) => `/catalogue/${slug}`,
  /** With a quality id, the product page opens on that quality. */
  product: (slug: string, qualityId?: string | null) =>
    qualityId ? `/product/${slug}?quality=${qualityId}` : `/product/${slug}`,
  shortlist: "/shortlist",
  cart: "/cart",
  search: "/search",
  orders: "/my-orders",
  privacy: "/privacy",
  about: "/about",
  contact: "/contact",
  admin: {
    root: "/admin",
    products: "/admin/products",
    /** The products list filtered to a category, and optionally a brand or quality of it. */
    productsIn: ({ category, brand, quality }: { category: string; brand?: string; quality?: string }) => {
      const params = new URLSearchParams({ category });
      if (brand) params.set("brand", brand);
      if (quality) params.set("quality", quality);
      return `/admin/products?${params.toString()}`;
    },
    newProduct: "/admin/products/new",
    product: (id: string, tab?: string) => (tab ? `/admin/products/${id}?tab=${tab}` : `/admin/products/${id}`),
    categories: "/admin/categories",
    category: (id: string, tab?: string) => (tab ? `/admin/categories/${id}?tab=${tab}` : `/admin/categories/${id}`),
    orders: "/admin/orders",
    newOrder: "/admin/orders/new",
    order: (id: string) => `/admin/orders/${id}`,
    /** Orders whose number, customer name or phone matches (used for "this customer's orders"). */
    ordersMatching: (search: string) => `/admin/orders?q=${encodeURIComponent(search)}`,
    leads: "/admin/leads",
    /** Opens the lead's side sheet on the Leads screen. */
    lead: (id: string) => `/admin/leads?lead=${id}`,
    media: "/admin/media",
    settings: "/admin/settings",
    team: "/admin/team",
  },
} as const;
