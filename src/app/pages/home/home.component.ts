import { Component, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PokemonService } from '../../services/pokemon.service';
import { PokemonSearchComponent } from '../../components/pokemon-search/pokemon-search.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,       // ✅ habilita *ngFor, *ngIf, etc.
    RouterModule,       // ✅ habilita [routerLink]
    TitleCasePipe,      // ✅ habilita o pipe | titlecase
    PokemonSearchComponent // ✅ habilita o componente de busca
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  pokemons: any[] = [];
  allPokemonNames: { name: string; url: string }[] = [];
  currentPage = 0;
  loading = false;

  constructor(private pokemonService: PokemonService) {}

  ngOnInit(): void {
    this.loadPokemons();
    this.loadAllNames();
  }

  loadPokemons(): void {
    this.loading = true;
    const offset = this.currentPage * 6; // 🔹 Mostra 6 por página
    this.pokemonService.getPokemons(6, offset).subscribe({
      next: (data) => {
        this.pokemons = data;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  searchPokemon(name: string): void {
    if (!name) {
      this.loadPokemons();
      return;
    }

    this.loading = true;
    const searchTerm = name.toLowerCase();

    this.pokemonService.getPokemonByName(searchTerm).subscribe({
      next: (data) => {
        this.pokemons = [data];
        this.loading = false;
      },
      error: () => {
        const filtered = this.allPokemonNames.filter(p =>
          p.name.includes(searchTerm)
        );

        if (filtered.length > 0) {
          // 🔹 Agora busca vários resultados parecidos
          const limited = filtered.slice(0, 6); // mostra até 6
          const requests = limited.map(p => this.pokemonService.getPokemonByName(p.name));

          import('rxjs').then(rx => {
            rx.forkJoin(requests).subscribe({
              next: (res) => this.pokemons = res,
              error: (err) => console.warn('Erro na busca aproximada:', err),
              complete: () => this.loading = false
            });
          });
        } else {
          this.pokemons = [];
          this.loading = false;
        }
      }
    });
  }

  loadAllNames(): void {
    this.pokemonService.getAllPokemonNames().subscribe({
      next: (res) => this.allPokemonNames = res,
      error: (err) => console.error('Erro ao carregar nomes:', err)
    });
  }

  nextPage(): void {
    this.currentPage++;
    this.loadPokemons();
  }

  prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadPokemons();
    }
  }
}
