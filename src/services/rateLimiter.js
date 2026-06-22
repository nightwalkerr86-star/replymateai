class DailyRateLimiter {
  constructor(limitPerDay = 30) {
    this.limitPerDay = limitPerDay;
    this.users = new Map();
  }

  consume(userId) {
    const key = String(userId);
    const today = new Date().toISOString().slice(0, 10);
    const existing = this.users.get(key);
    const entry = existing && existing.day === today ? existing : { day: today, count: 0 };

    if (entry.count >= this.limitPerDay) {
      this.users.set(key, entry);
      return {
        allowed: false,
        remaining: 0,
        limit: this.limitPerDay,
      };
    }

    entry.count += 1;
    this.users.set(key, entry);

    return {
      allowed: true,
      remaining: Math.max(this.limitPerDay - entry.count, 0),
      limit: this.limitPerDay,
    };
  }
}

module.exports = {
  DailyRateLimiter,
};
