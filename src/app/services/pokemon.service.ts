import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, switchMap, map } from 'rxjs';

/**
 * Serviço responsável por consumir a PokéAPI.
 * Centraliza todas as requisições HTTP de Pokémons.
 * 
 * Base da API: https://pokeapi.co/api/v2/
 */
@Injectable({
  providedIn: 'root'
})
export class PokemonService {
  /** URL base da PokéAPI */
  private baseUrl = 'https://pokeapi.co/api/v2';

  constructor(private http: HttpClient) {}

  /**
   * 🔹 Retorna uma lista paginada de Pokémons.
   * 
   * @param limit  Quantidade de Pokémons por página (default = 20)
   * @param offset Posição inicial dos resultados (default = 0)
   * @returns Observable com array de Pokémons completos (nome, id, sprites, tipos, etc.)
   */
  getPokemons(limit = 20, offset = 0): Observable<any[]> {
    return this.http
      .get<{ results: { name: string; url: string }[] }>(
        `${this.baseUrl}/pokemon?limit=${limit}&offset=${offset}`
      )
      .pipe(
        // 🔄 Para cada Pokémon básico, busca os detalhes completos (sprites, tipos, etc.)
        switchMap((response) => {
          const detailRequests: Observable<any>[] = response.results.map((p) =>
            this.http.get<any>(p.url)
          );

          // ⏱️ Aguarda todas as requisições e retorna um array de Pokémons completos
          return forkJoin<any[]>(detailRequests);
        })
      );
  }

  /**
   * 🔹 Busca um Pokémon específico pelo nome exato.
   * 
   * Exemplo: getPokemonByName('pikachu')
   * 
   * @param name Nome do Pokémon
   * @returns Observable com os dados do Pokémon encontrado
   */
  getPokemonByName(name: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/pokemon/${name.toLowerCase()}`);
  }

  /**
   * 🔹 Busca um Pokémon específico pelo ID.
   * 
   * Exemplo: getPokemonDetails(25)
   * 
   * @param id Número do Pokémon
   * @returns Observable com os dados do Pokémon encontrado
   */
  getPokemonDetails(id: string | number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/pokemon/${id}`);
  }

  /**
   * 🔹 Retorna uma lista leve com TODOS os nomes e URLs de Pokémons.
   * 
   * ⚙️ Essa função é usada para a busca aproximada (por prefixo),
   * permitindo encontrar “toge” → togepi, togetic, togekiss etc.
   * 
   * @returns Observable contendo um array de objetos { name, url }
   */
  getAllPokemonNames(): Observable<{ name: string; url: string }[]> {
    return this.http
      // Define o tipo da resposta corretamente
      .get<{ results: { name: string; url: string }[] }>(`${this.baseUrl}/pokemon?limit=10000`)
      .pipe(
        // Transforma o objeto retornado ({ results: [...] }) em apenas o array
        map((res) => res.results)
      );
  }
}
