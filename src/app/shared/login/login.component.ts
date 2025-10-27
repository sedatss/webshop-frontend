import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {ActivatedRoute, RouterLink} from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  username = '';
  password = '';
  loading = signal(false);
  message = signal<string | null>(null);

  protected redirectTo = '/';

  constructor(
    private readonly authService: AuthService,
    private readonly route: ActivatedRoute
  ) {
    const redirectParam = this.route.snapshot.queryParamMap.get('redirect');
    if (redirectParam) {
      this.redirectTo = redirectParam;
    }
  }

  ngOnInit(): void {
    const expired = this.route.snapshot.queryParamMap.get('expired');
    if (expired) {
      this.message.set(null);
      this.message.set('Je sessie is verlopen. Log opnieuw in.');
    }
  }

  async login(): Promise<void> {
    try {
      this.loading.set(true);
      this.message.set(null);
      await this.authService.login(this.username, this.password, this.redirectTo);
      this.message.set('✅ Inloggen gelukt!');
    } catch (err: any) {
      this.message.set(err.message || 'Inloggen mislukt.');
    } finally {
      this.loading.set(false);
    }
  }
}
