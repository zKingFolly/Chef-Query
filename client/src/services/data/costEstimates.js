// MOCK cost estimates for Budget Meals. THESE ARE NOT REAL MARKET PRICES.
// They are rough development figures so the Budget Meals UI can be built and tested.
// The UI always shows `source` and `updatedAt`, and the page carries a sample-data notice.
// Where real price data comes from, and who maintains it, is an open decision (PROJECT-SPEC §13).
//
// Shape per recipe: lines = [ingredientNumber (1-based, as listed in recipes.js), amountNGN ]
// for the recipe's own servings. Ingredients without a line (e.g. salt, water) are "not priced".
// Recipes missing from this map have no estimate, and the UI shows "Estimate unavailable".

export const SAMPLE_PRICE_SOURCE = 'Sample data for development, not real market prices';
export const SAMPLE_PRICE_LOCATION = 'Lagos';
export const SAMPLE_PRICE_DATE = '2026-11-18T00:00:00.000Z';

export const COST_LINES = {
  rcp_jollof: [[1, 2400], [2, 800], [3, 600], [4, 100], [5, 300], [6, 300], [7, 700], [8, 1500], [9, 100], [10, 100], [11, 100], [12, 200], [14, 400]],
  rcp_egusi: [[1, 2500], [2, 800], [3, 6000], [4, 1500], [5, 600], [6, 200], [7, 150], [8, 600], [9, 200], [10, 200]],
  rcp_efo: [[1, 800], [2, 900], [3, 200], [4, 150], [5, 500], [6, 300], [7, 400], [8, 1500], [9, 3750], [10, 100]],
  rcp_moimoi: [[1, 2100], [2, 600], [3, 100], [4, 150], [5, 450], [6, 400], [7, 200], [9, 600], [10, 500]],
  rcp_akara: [[1, 1400], [2, 150], [3, 100], [5, 2100]],
  rcp_agoyin: [[1, 2400], [2, 1100], [3, 400], [4, 600], [5, 300], [6, 400], [7, 100]],
  rcp_dodo: [[1, 1500], [3, 1000]],
  rcp_peppersoup: [[1, 5500], [2, 500], [3, 200], [4, 150], [5, 200], [6, 200], [7, 200]],
  rcp_puffpuff: [[1, 1200], [2, 300], [3, 400], [5, 200], [7, 2500]],
  rcp_asaro: [[1, 2000], [2, 500], [3, 600], [4, 100], [5, 150], [6, 400], [7, 1200], [8, 200], [9, 300]],
  rcp_okra: [[1, 800], [2, 400], [3, 3750], [4, 1200], [5, 400], [6, 200], [7, 150], [8, 300], [9, 100]],
  rcp_eba: [[1, 600]],
  // No estimate (on purpose, to exercise "Estimate unavailable"): rcp_suya, rcp_zobo, rcp_ayamase.
};
