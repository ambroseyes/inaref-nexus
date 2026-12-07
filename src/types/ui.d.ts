import type * as React from 'react';

/**
 * Fonction de rendu d'un composant `forwardRef` qui enveloppe une primitive Radix, un composant
 * React ou un élément DOM (`'button'`, `'div'`...). Les props et le type de la ref viennent de
 * `T` ; `Extra` ajoute les props propres au composant (variantes, `asChild`, `index`...).
 *
 * Usage (JSDoc) :
 *   React.forwardRef(/** @type {import('@/types/ui').PrimitiveRender<typeof DialogPrimitive.Title>} *\/ ((props, ref) => ...))
 */
export type PrimitiveRender<T extends React.ElementType, Extra = {}> = React.ForwardRefRenderFunction<
  React.ComponentRef<T>,
  React.ComponentPropsWithoutRef<T> & Extra
>;
