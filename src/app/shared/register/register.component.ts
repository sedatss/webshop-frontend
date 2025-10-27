import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  username = '';
  password = '';
  confirmPassword = '';
  message = signal<string | null>(null);
  loading = signal(false);

  private redirectTo = '/';

  constructor(
    private readonly authService: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    const redirectParam = this.route.snapshot.queryParamMap.get('redirect');
    if (redirectParam) {
      this.redirectTo = redirectParam;
    }
  }

  async register(): Promise<void> {
    if (this.password !== this.confirmPassword) {
      this.message.set('Wachtwoorden komen niet overeen.');
      return;
    }

    try {
      this.loading.set(true);
      this.message.set(null);

      await this.authService.register(this.username, this.password);

      await this.authService.login(this.username, this.password, this.redirectTo);

      this.message.set('Registratie succesvol! Je wordt doorgestuurd...');
    } catch (err: any) {
      this.message.set(err.message || 'Registratie mislukt.');
    } finally {
      this.loading.set(false);
    }
  }
}
