import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface PokemonData {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
      };
    };
  };
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

interface PokemonListItem {
  id: number;
  name: string;
  image: string;
}

export default function App() {
  const [query, setQuery] = useState("");
  const [pokemonList, setPokemonList] = useState<PokemonListItem[]>([]);
  const [pokemon, setPokemon] = useState<PokemonData | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadList(isRefresh = false) {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1351");
      if (!res.ok) throw new Error("Seznama ni bilo mogoče naložiti.");
      const data: { results: { name: string; url: string }[] } = await res.json();
      setPokemonList(
        data.results.map((_, i) => ({
          id: i + 1,
          name: data.results[i].name,
          image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${i + 1}.png`,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prišlo je do napake pri nalaganju.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function fetchPokemon() {
    const cleanQuery = query.trim().toLowerCase();
    if (!cleanQuery) {
      setError("Vpiši ime ali številko Pokémona.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(cleanQuery)}`
      );
      if (!response.ok) {
        throw new Error("Pokémona s tem imenom ali ID-jem ni bilo mogoče najti.");
      }
      const data: PokemonData = await response.json();
      setPokemon(data);
    } catch (err) {
      setPokemon(null);
      setError(err instanceof Error ? err.message : "Prišlo je do napake pri nalaganju.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadList();
  }, []);

  const imageUrl =
    pokemon?.sprites.other?.["official-artwork"]?.front_default ||
    pokemon?.sprites.front_default ||
    null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pokédex</Text>

      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          onSubmitEditing={fetchPokemon}
        />
        <TouchableOpacity style={styles.button} onPress={fetchPokemon}>
          <Text style={styles.buttonText}>Poišči</Text>
        </TouchableOpacity>
      </View>

      {loading && !refreshing && <ActivityIndicator size="large" style={styles.loader} />}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => loadList()}>
            <Text style={styles.buttonText}>Poskusi znova</Text>
          </TouchableOpacity>
        </View>
      )}

      {pokemon && !loading && (
        <View style={styles.card}>
          <Text style={styles.name}>
            #{pokemon.id} {pokemon.name.toUpperCase()}
          </Text>

          {imageUrl && (
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              resizeMode="contain"
            />
          )}

          <Text style={styles.subtitle}>
            Tip: {pokemon.types.map((item) => item.type.name).join(", ")}
          </Text>

          <View style={styles.statsBox}>
            {pokemon.stats.slice(0, 3).map((s) => (
              <Text key={s.stat.name} style={styles.statText}>
                {s.stat.name}: {s.base_stat}
              </Text>
            ))}
          </View>
        </View>
      )}

      {!loading && (
        <FlatList
          data={pokemonList}
          keyExtractor={(item) => String(item.id)}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => loadList(true)} />
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <Image source={{ uri: item.image }} style={styles.rowImg} resizeMode="contain" />
              <Text style={styles.rowText}>
                #{item.id} {item.name.toUpperCase()}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#f4f6f9",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
  },
  searchRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d0d7de",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
  },
  button: {
    backgroundColor: "#e3350d",
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
  loader: {
    marginTop: 24,
  },
  errorBox: {
    marginTop: 8,
    gap: 8,
  },
  error: {
    color: "#b42318",
  },
  retryBtn: {
    backgroundColor: "#333",
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignSelf: "flex-start",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    gap: 12,
  },
  rowImg: {
    width: 48,
    height: 48,
  },
  rowText: {
    fontSize: 15,
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginTop: 8,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 8,
  },
  image: {
    width: 180,
    height: 180,
    marginVertical: 8,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: "500",
    marginTop: 4,
  },
  statsBox: {
    marginTop: 12,
    width: "100%",
    gap: 4,
  },
  statText: {
    fontSize: 14,
  },
});