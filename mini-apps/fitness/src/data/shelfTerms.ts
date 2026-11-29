/**
 * shelfTerms.ts — the words a store's rate row uses for a shelf's category,
 * so a row like "Cashback on Books (… Sports, Food & Nutrition)" is understood
 * to cover supplements. This is vocabulary, not data: no brand, store or
 * percentage lives here. When more shelves arrive (shoes, wearables), each
 * gets its own list; the rate itself always comes from the API payload.
 */
export const SUPPLEMENT_TERMS = ['food & nutrition', 'nutrition', 'supplement', 'protein', 'health & wellness', 'sports nutrition'];
