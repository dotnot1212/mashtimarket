// Shopping Guide Page JavaScript

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    initializeFAQ();
    addAnimations();
});

// Initialize FAQ functionality
function initializeFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {
            // Close other FAQ items
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current FAQ item
            item.classList.toggle('active');
        });
    });
}

// Add animations to page elements
function addAnimations() {
    // Add fade-in animation to step items
    const stepItems = document.querySelectorAll('.step-item');
    stepItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.2}s`;
        item.classList.add('fade-in');
    });
    
    // Add slide-in animation to sections
    const sections = document.querySelectorAll('.guide-intro, .shopping-steps, .payment-info-section, .shipping-info-section, .faq-section, .contact-section');
    sections.forEach((section, index) => {
        section.style.animationDelay = `${index * 0.1}s`;
        section.classList.add('slide-in-left');
    });
}

// Smooth scroll to FAQ section from contact page
function scrollToFAQ() {
    const faqSection = document.querySelector('.faq-section');
    if (faqSection) {
        faqSection.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        // Add highlight effect
        faqSection.style.background = '#e3f2fd';
        setTimeout(() => {
            faqSection.style.background = 'white';
        }, 2000);
    }
}

// Check if page was opened from contact page with FAQ anchor
if (window.location.hash === '#faq') {
    setTimeout(scrollToFAQ, 500);
}

// Add copy functionality to bank details
function copyBankInfo(type) {
    let text = '';
    
    switch(type) {
        case 'card':
            text = '۶۱۰۴-۳۳۷۷-۸۸۸۸-۹۹۹۹';
            break;
        case 'sheba':
            text = 'IR۰۶۰۶۲۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰۰';
            break;
    }
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
            showNotification('اطلاعات کپی شد!', 'success');
        }).catch(() => {
            fallbackCopyTextToClipboard(text);
        });
    } else {
        fallbackCopyTextToClipboard(text);
    }
}

// Fallback copy function for older browsers
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showNotification('اطلاعات کپی شد!', 'success');
    } catch (err) {
        showNotification('خطا در کپی کردن اطلاعات', 'error');
    }
    
    document.body.removeChild(textArea);
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#667eea'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
        font-family: inherit;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS for slideOutRight animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Add copy buttons to bank details
document.addEventListener('DOMContentLoaded', function() {
    const bankDetails = document.querySelector('.bank-details');
    if (bankDetails) {
        const cardNumber = bankDetails.querySelector('p:nth-child(2)');
        const shebaNumber = bankDetails.querySelector('p:nth-child(3)');
        
        if (cardNumber) {
            cardNumber.innerHTML += ' <button onclick="copyBankInfo(\'card\')" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 2px 8px; border-radius: 4px; cursor: pointer; font-size: 0.8rem; margin-right: 8px;"><i class="fas fa-copy"></i></button>';
        }
        
        if (shebaNumber) {
            shebaNumber.innerHTML += ' <button onclick="copyBankInfo(\'sheba\')" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 2px 8px; border-radius: 4px; cursor: pointer; font-size: 0.8rem; margin-right: 8px;"><i class="fas fa-copy"></i></button>';
        }
    }
}); 