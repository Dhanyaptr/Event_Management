// Admin page fetches all unverified companies
app.get('/admin', async (req, res) => {
    try {
        const unverifiedCompanies = await Detail.find({ verified: false });
        let companyListHtml = unverifiedCompanies.map(company => `
            <li>
                <h3>${company.companyName}</h3>
                <p><strong>Services:</strong> ${company.servicesProvided}</p>
                <p><strong>Starting Price:</strong> ${company.startingPrice}</p>
                <p><strong>Contact:</strong> ${company.contact}</p>
                <p><strong>Address:</strong> ${company.address}</p>
                <p><strong>Domain:</strong> ${company.domain}</p>
                <button onclick="verifyCompany('${company._id}')">Verify</button>
            </li>
        `).join('');

        res.send(`
            <html>
                <head><title>Admin Panel</title></head>
                <body>
                    <h1>Admin Panel - Unverified Companies</h1>
                    <ul>${companyListHtml}</ul>
                    <script>
                        function verifyCompany(id) {
                            fetch('/api/companies/' + id + '/verify', { method: 'PUT' })
                                .then(response => response.json())
                                .then(data => {
                                    alert('Company verified successfully!');
                                    location.reload(); // Reload to update the list
                                })
                                .catch(error => {
                                    alert('Error verifying company');
                                });
                        }
                    </script>
                </body>
            </html>
        `);
    } catch (error) {
        console.error('Error fetching unverified companies:', error);
        res.status(500).send('Error fetching companies');
    }
});
