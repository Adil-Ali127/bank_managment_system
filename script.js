// Bank Management System - Core JavaScript

class BankAccount {
    constructor(accountNumber, accountHolder, initialBalance = 0) {
        this.accountNumber = accountNumber;
        this.accountHolder = accountHolder;
        this.balance = initialBalance;
        this.transactions = [];
        this.accountType = 'Savings';
        this.createdAt = new Date();
    }

    deposit(amount, description = 'Deposit') {
        if (amount <= 0) {
            throw new Error('Deposit amount must be positive');
        }
        
        this.balance += amount;
        this.transactions.push({
            type: 'deposit',
            amount: amount,
            description: description,
            date: new Date(),
            balanceAfter: this.balance
        });
        
        return this.balance;
    }

    withdraw(amount, description = 'Withdrawal') {
        if (amount <= 0) {
            throw new Error('Withdrawal amount must be positive');
        }
        
        if (amount > this.balance) {
            throw new Error('Insufficient funds');
        }
        
        this.balance -= amount;
        this.transactions.push({
            type: 'withdrawal',
            amount: amount,
            description: description,
            date: new Date(),
            balanceAfter: this.balance
        });
        
        return this.balance;
    }

    transfer(amount, targetAccount, description = 'Transfer') {
        if (amount <= 0) {
            throw new Error('Transfer amount must be positive');
        }
        
        if (amount > this.balance) {
            throw new Error('Insufficient funds');
        }
        
        this.withdraw(amount, `Transfer to ${targetAccount.accountHolder}`);
        targetAccount.deposit(amount, `Transfer from ${this.accountHolder}`);
        
        this.transactions.push({
            type: 'transfer',
            amount: amount,
            description: description,
            targetAccount: targetAccount.accountNumber,
            date: new Date(),
            balanceAfter: this.balance
        });
        
        return this.balance;
    }

    getTransactionHistory() {
        return this.transactions;
    }

    getAccountSummary() {
        return {
            accountNumber: this.accountNumber,
            accountHolder: this.accountHolder,
            balance: this.balance,
            accountType: this.accountType,
            createdAt: this.createdAt,
            totalTransactions: this.transactions.length
        };
    }
}

class BankManagementSystem {
    constructor() {
        this.accounts = new Map();
        this.currentUser = null;
        this.loadFromLocalStorage();
    }

    createAccount(accountHolder, initialBalance = 0) {
        const accountNumber = this.generateAccountNumber();
        const newAccount = new BankAccount(accountNumber, accountHolder, initialBalance);
        this.accounts.set(accountNumber, newAccount);
        this.saveToLocalStorage();
        return newAccount;
    }

    generateAccountNumber() {
        return 'ACC' + Date.now() + Math.floor(Math.random() * 1000);
    }

    getAccount(accountNumber) {
        return this.accounts.get(accountNumber);
    }

    getAllAccounts() {
        return Array.from(this.accounts.values());
    }

    deleteAccount(accountNumber) {
        if (this.accounts.has(accountNumber)) {
            this.accounts.delete(accountNumber);
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    login(accountNumber) {
        const account = this.getAccount(accountNumber);
        if (account) {
            this.currentUser = account;
            return account;
        }
        return null;
    }

    logout() {
        this.currentUser = null;
    }

    getCurrentUser() {
        return this.currentUser;
    }

    saveToLocalStorage() {
        const data = {
            accounts: Array.from(this.accounts.entries()).map(([key, account]) => ({
                accountNumber: account.accountNumber,
                accountHolder: account.accountHolder,
                balance: account.balance,
                transactions: account.transactions,
                accountType: account.accountType,
                createdAt: account.createdAt
            }))
        };
        localStorage.setItem('bankSystem', JSON.stringify(data));
    }

    loadFromLocalStorage() {
        const data = JSON.parse(localStorage.getItem('bankSystem'));
        if (data) {
            data.accounts.forEach(accountData => {
                const account = new BankAccount(
                    accountData.accountNumber,
                    accountData.accountHolder,
                    accountData.balance
                );
                account.transactions = accountData.transactions || [];
                account.accountType = accountData.accountType || 'Savings';
                account.createdAt = new Date(accountData.createdAt);
                this.accounts.set(accountData.accountNumber, account);
            });
        }
    }

    // Transaction analysis methods
    getMonthlySummary(accountNumber, year, month) {
        const account = this.getAccount(accountNumber);
        if (!account) return null;

        const monthlyTransactions = account.transactions.filter(transaction => {
            const transactionDate = new Date(transaction.date);
            return transactionDate.getFullYear() === year && 
                   transactionDate.getMonth() === month;
        });

        const income = monthlyTransactions
            .filter(t => t.type === 'deposit')
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = monthlyTransactions
            .filter(t => t.type === 'withdrawal' || t.type === 'transfer')
            .reduce((sum, t) => sum + t.amount, 0);

        return {
            income,
            expenses,
            netChange: income - expenses,
            transactionCount: monthlyTransactions.length,
            transactions: monthlyTransactions
        };
    }
}

// Initialize bank system
const bankSystem = new BankManagementSystem();

// UI Helper Functions
class BankUI {
    static formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    }

    static formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    static showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button class="notification-close">&times;</button>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: space-between;
            min-width: 300px;
            animation: slideIn 0.3s ease;
        `;

        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    static createTransactionRow(transaction) {
        const row = document.createElement('tr');
        
        const typeClass = transaction.type === 'deposit' ? 'type-deposit' : 
                         transaction.type === 'withdrawal' ? 'type-withdraw' : 'type-transfer';
        
        const amountColor = transaction.type === 'deposit' ? 'success-green' : 'danger-red';
        
        row.innerHTML = `
            <td>
                <strong>${transaction.description}</strong>
                <p style="color: var(--text-light); font-size: 0.9rem;">
                    ${transaction.targetAccount ? `To: ${transaction.targetAccount}` : ''}
                </p>
            </td>
            <td>${this.formatDate(transaction.date)}</td>
            <td style="color: var(--${amountColor}); font-weight: 600;">
                ${transaction.type === 'deposit' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
            </td>
            <td><span class="transaction-type ${typeClass}">${transaction.type}</span></td>
        `;
        
        return row;
    }
}

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        margin-left: 15px;
    }
`;
document.head.appendChild(notificationStyles);

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BankAccount, BankManagementSystem, BankUI };
} else {
    window.BankSystem = { BankAccount, BankManagementSystem, BankUI, bankSystem };
}