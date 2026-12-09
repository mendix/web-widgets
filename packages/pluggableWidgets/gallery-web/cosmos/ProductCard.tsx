import { ReactElement } from "react";
import { Product } from "./products";
import "./prototype.css";

export function ProductCard({ product }: { product: Product }): ReactElement {
    return (
        <article className="proto-card">
            <div className="proto-card-image" style={{ background: product.color }}>
                {product.category}
            </div>
            <div className="proto-card-body">
                <h4 className="proto-card-title">{product.name}</h4>
                <div className="proto-card-meta">
                    <span>€ {product.price}</span>
                    <span>★ {product.rating.toFixed(1)}</span>
                </div>
                {!product.inStock && <span className="proto-card-badge">Out of stock</span>}
            </div>
        </article>
    );
}
