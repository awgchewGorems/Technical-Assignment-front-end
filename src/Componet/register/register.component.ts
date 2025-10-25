import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthServiceService } from '../../Service/auth-service.service';
import { Router } from '@angular/router';


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  submitted = false;
  loading = false;

  constructor(private fb: FormBuilder,private service: AuthServiceService,private router: Router) {
    this.registerForm = this.fb.group(
      {
        FName: ['', [Validators.required, Validators.minLength(2)]],
        MName: ['', [Validators.required, Validators.minLength(2)]],
        LName: ['', [Validators.required, Validators.minLength(2)]],
        Email: ['', [Validators.required, Validators.email]],
        Address: ['', [Validators.required, Validators.minLength(5)]],
        UserName: ['', [Validators.required, Validators.minLength(4)]],
        Password: ['', [Validators.required, Validators.minLength(6)]],
        ConfirmPassword: ['', [Validators.required]],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  // ✅ Password and Confirm Password validation
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('Password')?.value;
    const confirmPassword = form.get('ConfirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }

  // Easy access to form controls in template
  get f() {
    return this.registerForm.controls;
  }
goToLogin() {
    this.router.navigate(['/login']);
  }
  register() {
    this.submitted = true;


    this.loading = true;
    console.log('Registration data:', this.registerForm.value);
this.service.register(this.registerForm.value).subscribe({
  next: (response) => {
    console.log('Registration successful:', response);
     this.router.navigate(['/login']);
  },
  error: (error) => {
    console.error('Registration error:', error);
  }
});
    // Simulate API call
    setTimeout(() => {
      alert('User registered successfully!');
      this.loading = false;
      this.registerForm.reset();
      this.submitted = false;
    }, 1500);
  }
}
