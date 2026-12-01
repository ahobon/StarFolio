const STAR_BALANCE_STORAGE_KEY = "starfolio-star-balance";
const MAX_STAR_AMOUNT = 999;

export interface StarBalance {
  getStarAmount(): number;
  buying(price: number): boolean;
}

export class StarWallet implements StarBalance {
  getStarAmount(): number {
    const storedAmount = globalThis.localStorage.getItem(
      STAR_BALANCE_STORAGE_KEY,
    );
    if (storedAmount === null) {
      return 0;
    }

    const starAmount = Number(storedAmount);
    if (
      !Number.isInteger(starAmount) ||
      starAmount < 0 ||
      starAmount > MAX_STAR_AMOUNT
    ) {
      throw new Error("The stored star balance is invalid.");
    }

    return starAmount;
  }

  add(amount: number): void {
    this.validateAmount(amount);
    const nextAmount = Math.min(MAX_STAR_AMOUNT, this.getStarAmount() + amount);
    globalThis.localStorage.setItem(
      STAR_BALANCE_STORAGE_KEY,
      String(nextAmount),
    );
  }

  buying(price: number): boolean {
    this.validateAmount(price);
    const currentAmount = this.getStarAmount();
    if (currentAmount < price) {
      return false;
    }

    globalThis.localStorage.setItem(
      STAR_BALANCE_STORAGE_KEY,
      String(currentAmount - price),
    );
    return true;
  }

  private validateAmount(amount: number): void {
    if (!Number.isInteger(amount) || amount < 0 || amount > MAX_STAR_AMOUNT) {
      throw new RangeError("Star amounts must be integers between 0 and 999.");
    }
  }
}
