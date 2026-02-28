import Image from "next/image";
import ProductArt from "./ProductArt";

type Props = {
  product: { slug: string; name: string; origin?: string; image?: string; category: string };
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** Product photo with an illustrated fallback when no image is set. */
export default function ProductImage({ product, sizes, priority, className = "" }: Props) {
  if (!product.image) {
    return (
      <ProductArt
        slug={product.slug}
        name={product.name}
        origin={product.origin}
        category={product.category}
        className={`absolute inset-0 h-full w-full ${className}`}
      />
    );
  }
  return (
    <Image
      src={product.image}
      alt={product.name}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover ${className}`}
    />
  );
}
