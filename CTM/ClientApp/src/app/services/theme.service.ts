import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private themeSubject = new BehaviorSubject<string>('light-theme');
    theme$ = this.themeSubject.asObservable();

    constructor() {
        const savedTheme = localStorage.getItem('theme') || 'light-theme';
        this.setTheme(savedTheme);
    }

    toggleTheme() {
        const currentTheme = this.themeSubject.value;
        const newTheme = currentTheme === 'light-theme' ? 'dark-theme' : 'light-theme';
        this.setTheme(newTheme);
    }

    private setTheme(theme: string) {
        this.themeSubject.next(theme);
        localStorage.setItem('theme', theme);
        document.body.className = theme;
    }
}
