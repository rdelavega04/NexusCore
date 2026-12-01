import { Component, OnDestroy, OnInit } from "@angular/core";

@Component({
  selector: 'app-bag',
  standalone: true,
  imports: [
  ],
  templateUrl: './bag.component.html',
  styleUrl: './bag.component.scss',
})
export class BagComponent implements OnInit, OnDestroy {
    constructor(
    ) {}

    ngOnInit(): void {
    }

    ngOnDestroy(): void {
    }
}