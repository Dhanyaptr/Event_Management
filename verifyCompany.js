// verifyCompany.js

function verifyCompany(companyId) {
    if (confirm('Are you sure you want to verify this company?')) {
        fetch('/api/companies/' + companyId + '/verify', {
            method: 'PUT'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Company verified successfully!');
                location.reload(); // Reload to update the list
            } else {
                alert('Error verifying company');
            }
        })
        .catch(error => {
            alert('Error verifying company');
            console.error('Error verifying company:', error);
        });
    }
}
