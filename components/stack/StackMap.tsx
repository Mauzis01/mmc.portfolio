"use client";

import { useState } from "react";
import { STACK_LAYERS, STACK_PRODUCTS, type StackProduct, type StackTool } from "@/app/content";
import "./stack-map.css";

type Picked = { product: StackProduct } | { tool: StackTool };

const LAYERS: readonly { layer: string; tools: readonly StackTool[] }[] = STACK_LAYERS;

function productsBuiltWith(tool: StackTool): StackProduct[] {
  return STACK_PRODUCTS.filter((product) => product.tools.includes(tool));
}

function isTiedToAProduct(tool: StackTool): boolean {
  return productsBuiltWith(tool).length > 0;
}

const TOOLS_NOT_TIED_TO_A_PRODUCT = LAYERS.flatMap((row) => row.tools).filter((tool) => !isTiedToAProduct(tool));

/** Pick a product to light up the tools it runs on, or a tool to light up the products it shipped in. */
export default function StackMap() {
  const [picked, setPicked] = useState<Picked>({ product: STACK_PRODUCTS[0] });

  const pickedProduct = "product" in picked ? picked.product : undefined;
  const pickedTool = "tool" in picked ? picked.tool : undefined;
  const litTools: readonly StackTool[] = pickedProduct ? pickedProduct.tools : [];
  const litProducts = pickedTool ? productsBuiltWith(pickedTool) : [];

  return (
    <div className="card reveal sk">
      <div className="sk-products" role="group" aria-label="Products">
        {STACK_PRODUCTS.map((product) => (
          <button
            key={product.name}
            type="button"
            className="sk-pick sk-product"
            aria-pressed={product === pickedProduct}
            data-lit={litProducts.includes(product)}
            onClick={() => setPicked({ product })}
          >
            <b>{product.name}</b>
            <span className="mono">{product.company}</span>
          </button>
        ))}
      </div>

      <div>
        <p className="sk-readout" aria-live="polite">
          {pickedProduct && <><b>{pickedProduct.name}</b> runs on the {pickedProduct.tools.length} lit tools.</>}
          {pickedTool && <><b>{pickedTool}</b> shipped in {litProducts.map((product) => product.name).join(", ")}.</>}
        </p>
        <dl className="sk-layers">
          {LAYERS.map((row) => (
            <div key={row.layer} className="sk-layer">
              <dt>{row.layer}</dt>
              <dd>
                {row.tools.filter(isTiedToAProduct).map((tool) => (
                  <button
                    key={tool}
                    type="button"
                    className="sk-pick sk-tool"
                    aria-label={`${tool}, shipped in ${productsBuiltWith(tool).map((product) => product.name).join(", ")}`}
                    aria-pressed={tool === pickedTool}
                    data-lit={litTools.includes(tool)}
                    onClick={() => setPicked({ tool })}
                  >
                    {tool}
                  </button>
                ))}
              </dd>
            </div>
          ))}
          <div className="sk-layer">
            <dt>Also use</dt>
            <dd>{TOOLS_NOT_TIED_TO_A_PRODUCT.map((tool) => <span key={tool} className="chip">{tool}</span>)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
