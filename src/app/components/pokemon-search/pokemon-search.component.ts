import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-pokemon-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <input
      type="text"
      [formControl]="searchControl"
      placeholder="🔍 Buscar Pokémon pelo nome..."
      class="search-input"
    />
  `,
  styles: [`
    .search-input {
      width: 100%;
      padding: 10px;
      margin: 10px 0 20px;
      font-size: 16px;
      border: 1px solid #ddd;
      border-radius: 6px;
    }
  `]
})
export class PokemonSearchComponent {
  @Output() search = new EventEmitter<string>();
  searchControl = new FormControl('');

  constructor() {
    this.searchControl.valueChanges
      .pipe(
        debounceTime(500), // espera meio segundo
        distinctUntilChanged()
      )
      .subscribe((value) => this.search.emit(value || ''));
  }
}
