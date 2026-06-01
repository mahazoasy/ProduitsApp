import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { fetchProducts, searchProducts, Product, ProductsResponse } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import ProductCard from '../components/ProductCard';

const ITEMS_PER_PAGE = 10; // Nombre d'éléments par page

export default function ProductsScreen() {
  // États
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // Valeur debouncée de la recherche (500ms)
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Fonction pour charger les données (normales ou recherche)
  const loadData = useCallback(
    async (page: number, query: string) => {
      setLoading(true);
      const skip = (page - 1) * ITEMS_PER_PAGE;
      try {
        let response: ProductsResponse;
        if (query.trim() === '') {
          // Pas de recherche : liste complète
          response = await fetchProducts(ITEMS_PER_PAGE, skip);
          setIsSearching(false);
        } else {
          // Recherche avec mot-clé
          response = await searchProducts(query, ITEMS_PER_PAGE, skip);
          setIsSearching(true);
        }
        setProducts(response.products);
        const total = response.total;
        const pages = Math.ceil(total / ITEMS_PER_PAGE);
        setTotalPages(pages);
      } catch (error) {
        console.error('Erreur de chargement :', error);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Effet pour charger la première page au démarrage
  useEffect(() => {
    loadData(1, '');
  }, []);

  // Effet pour recharger lorsque la recherche débouncée change
  useEffect(() => {
    // On revient à la page 1 pour les nouveaux résultats
    setCurrentPage(1);
    loadData(1, debouncedSearchQuery);
  }, [debouncedSearchQuery, loadData]);

  // Gestion du changement de page
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      setCurrentPage(page);
      loadData(page, debouncedSearchQuery);
    }
  };

  // Rendu d'un élément de la liste
  const renderProduct = ({ item }: { item: Product }) => <ProductCard product={item} />;

  // En-tête avec la barre de recherche
  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un produit..."
          placeholderTextColor="#aaa"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        )}
      </View>
      {isSearching && searchQuery.trim() !== '' && (
        <Text style={styles.searchInfo}>
          Résultats pour "{debouncedSearchQuery}"
        </Text>
      )}
    </View>
  );

  // Pied de page : pagination
  const renderFooter = () => {
    if (totalPages <= 1) return null;
    return (
      <View style={styles.pagination}>
        <TouchableOpacity
          style={[styles.pageButton, currentPage === 1 && styles.disabledButton]}
          onPress={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <Text style={styles.pageText}>← Précédent</Text>
        </TouchableOpacity>
        <Text style={styles.pageInfo}>
          Page {currentPage} / {totalPages}
        </Text>
        <TouchableOpacity
          style={[styles.pageButton, currentPage === totalPages && styles.disabledButton]}
          onPress={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          <Text style={styles.pageText}>Suivant →</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading && products.length === 0) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1A73E8" />
        <Text>Chargement des produits...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderProduct}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  listContent: {
    paddingBottom: 20,
  },
  header: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2f2f2',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    fontSize: 16,
    color: '#999',
    fontWeight: 'bold',
  },
  searchInfo: {
    marginTop: 8,
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  pageButton: {
    backgroundColor: '#1A73E8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  pageText: {
    color: '#fff',
    fontWeight: '600',
  },
  pageInfo: {
    fontSize: 14,
    color: '#333',
  },
});