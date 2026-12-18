import { ProductEditor } from "@/components/admin/ProductEditor";
import { getCategories } from "@/lib/content";

export default function NewProduct() {
  const cats = getCategories(true).map((c) => ({ id: c.id, name: c.name }));
  return (
    <ProductEditor categories={cats} initial={{ categoryId: cats[0]?.id ?? 0, slug: "", name: "", variant: "", summary: "", description: "", specs: [{ label: "Average grain length", value: "" }, { label: "Moisture", value: "" }, { label: "Broken grains", value: "" }], packing: "", moq: "1 × 20 ft container", ports: "Mundra · Kandla · Nhava Sheva", incoterms: "FOB · CFR · CIF", origin: "India", image: null, gallery: [], pdf: null, status: "draft", featured: false, sort: 0 }} />
  );
}
