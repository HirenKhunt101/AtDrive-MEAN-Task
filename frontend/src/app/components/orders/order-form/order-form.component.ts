import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../../services/order.service';
import { ProductService } from '../../../services/product.service';
import { AuthService } from '../../../services/auth.service';
import { Product } from '../../../models/product.model';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './order-form.component.html',
  styleUrls: ['../../products/product-form/product-form.component.css', './order-form.component.css']
})
export class OrderFormComponent implements OnInit {
  isEditMode = false;
  orderId: string | null = null;
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  loadError = '';

  availableProducts: Product[] = [];
  selectedProducts: Product[] = [];
  totalAmount = 0;

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.orderId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.orderId;

    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.loadError = '';

    // First load all available products
    this.productService.getProducts().subscribe({
      next: (res) => {
        this.availableProducts = res.data;

        if (this.isEditMode && this.orderId) {
          // If edit mode, load the order details
          this.orderService.getOrder(this.orderId).subscribe({
            next: (orderRes) => {
              const order = orderRes.data;

              // Populate selected products based on order.productIds
              if (order.productIds && order.productIds.length > 0) {
                // order.productIds might be populated objects or just IDs depending on the backend
                const ids = order.productIds.map((p: any) => p._id || p);

                this.selectedProducts = this.availableProducts.filter(p =>
                  ids.includes(p._id)
                );
              }

              this.calculateTotal();
              this.isLoading = false;
            },
            error: () => {
              this.loadError = 'Failed to load order details.';
              this.isLoading = false;
            }
          });
        } else {
          this.isLoading = false;
        }
      },
      error: () => {
        this.loadError = 'Failed to load available products.';
        this.isLoading = false;
      }
    });
  }

  isProductSelected(id: string): boolean {
    return this.selectedProducts.some(p => p._id === id);
  }

  toggleProductSelection(product: Product): void {
    const index = this.selectedProducts.findIndex(p => p._id === product._id);

    if (index > -1) {
      // Remove if already selected
      this.selectedProducts.splice(index, 1);
    } else {
      // Add if not selected
      this.selectedProducts.push(product);
    }

    this.calculateTotal();
  }

  calculateTotal(): void {
    this.totalAmount = this.selectedProducts.reduce((sum, product) => sum + product.price, 0);
  }

  onSubmit(form: NgForm): void {
    if (this.selectedProducts.length === 0) return;

    this.isSaving = true;
    this.errorMessage = '';

    const user = this.authService.getUser();
    if (!user) {
      this.errorMessage = 'User not authenticated.';
      this.isSaving = false;
      return;
    }

    const orderData = {
      userId: user.id,
      productIds: this.selectedProducts.map(p => p._id!),
      totalAmount: this.totalAmount
    };

    if (this.isEditMode && this.orderId) {
      this.orderService.updateOrder(this.orderId, orderData as any).subscribe({
        next: () => {
          this.isSaving = false;
          this.router.navigate(['/orders']);
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to update order.';
        }
      });
    } else {
      this.orderService.createOrder(orderData as any).subscribe({
        next: () => {
          this.isSaving = false;
          this.router.navigate(['/orders']);
        },
        error: (err) => {
          this.isSaving = false;
          this.errorMessage = err.error?.message || 'Failed to create order.';
        }
      });
    }
  }
}
