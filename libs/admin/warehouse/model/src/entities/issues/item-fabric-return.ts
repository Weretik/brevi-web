/**
 * Fabric of one stock pair that went to an item: issued by cutting, returned to the stock, and what
 * the item kept (issued minus returned). Pairs outside the plan (a substitute fabric) are here too.
 */
export interface ItemFabricPair {
  fabricCode: string;
  colorKey: string;
  color: string;
  issued: number;
  returned: number;
  consumed: number;
}

/** «Повернення на склад»: unused metres of a pair go back to the stock. */
export interface ReturnItemFabricBody {
  operationId: string;
  fabricCode: string;
  color: string;
  meters: number;
  returnedOn: string;
  note: string | null;
}
