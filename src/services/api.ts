// src/services/api.ts
import axios from 'axios';

// URL de base de l'API
const BASE_URL = 'https://dummyjson.com';

// Instance Axios configurée
export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Types des réponses
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

// Récupérer tous les produits (paginé)
export const fetchProducts = async (limit: number, skip: number): Promise<ProductsResponse> => {
  const response = await api.get<ProductsResponse>(`/products`, {
    params: { limit, skip },
  });
  return response.data;
};

// Rechercher des produits par mot-clé (paginé)
export const searchProducts = async (
  query: string,
  limit: number,
  skip: number
): Promise<ProductsResponse> => {
  const response = await api.get<ProductsResponse>(`/products/search`, {
    params: { q: query, limit, skip },
  });
  return response.data;
};