const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const path = require('path');
const app = express();
const multer = require('multer');

// Middleware to parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));// Set up body parser middleware
app.use(express.json());
// Set up multer for handling file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');  // Directory to save the uploaded images
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));  // Create unique file names
    }
});

const upload = multer({ storage: storage });

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/Eventmanagement', { 
    useNewUrlParser: true, 
    useUnifiedTopology: true,
    useFindAndModify: false // Add this option to disable the deprecated findAndModify
})
.then(() => console.log('Connected to MongoDB'))
.catch((error) => {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);  // Exit process if MongoDB connection fails
});

// Define the schema and model for company details
const detailsSchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    address: { type: String, required: true },
    startingPrice: { type: String, required: true },
    contact: { type: String, required: true },
    servicesProvided: { type: String, required: true },
    domain: { type: String, required: true },
    imagePath: { type: String, required: false },  // Add imagePath to store image path
    verified: { type: Boolean, default: false },  // Add verified flag to schema
});

const Detail = mongoose.model('Detail', detailsSchema);

// Define the schema and model for user signup
const signupSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
});
const Signup = mongoose.model('Signup', signupSchema);

// Route to handle form submission for company details, including file upload
app.post('/submit', upload.single('companyImage'), async (req, res) => {
    const { companyName, address, startingPrice, contact, servicesProvided, domain } = req.body;

    // Ensure all required fields are provided
    if (!companyName || !address || !startingPrice || !contact || !servicesProvided || !domain) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    // Handle the image upload
    let imagePath = null;
    if (req.file) {
        // Save only the filename (not the full path)
        imagePath = 'uploads/'+req.file.filename;  // This stores only the filename, like 'image1.png'
    }

    // Create a new Detail instance with the form data
    const detail = new Detail({
        companyName,
        address,
        startingPrice,
        contact,
        servicesProvided,
        domain,
        imagePath,  // Save the filename (not the full path)
    });

    try {
        // Save the detail to the database
        await detail.save();
        res.json({ success: true, message: 'Your details are submitted successfully!' });
    } catch (error) {
        console.error('Error saving form data:', error);
        res.status(500).json({ success: false, message: 'There was an error saving the form data.' });
    }
});

// Route to handle user signup with password hashing
app.post('/submit-signup', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    try {
        const existingUser = await Signup.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email is already in use.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10); // Hash the password

        const signup = new Signup({
            username,
            email,
            password: hashedPassword,
        });

        await signup.save();
        res.json({ success: true, message: 'Signup successful!' });
    } catch (error) {
        console.error('Error saving signup data:', error);
        res.status(500).json({ success: false, message: 'There was an error saving the signup data.' });
    }
});

// Route to handle user login
app.post('/login', async (req, res) => {
    console.log('Received login request:', req.body);  // Add log here

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    try {
        const user = await Signup.findOne({ email });
        if (!user) {
            console.log('User not found in DB');  // Log here if user is not found
            return res.status(400).json({ success: false, message: 'User not found.' });
        }

        console.log('User found:', user);  // Log the user details (excluding sensitive data)

        const passwordMatch = await bcrypt.compare(password, user.password);
        console.log('Password comparison result:', passwordMatch);  // Log password comparison result

        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: 'Incorrect password.' });
        }

        const response = { success: true, message: 'Login successful!' };
        console.log('Sending response:', response);  // Log the response being sent
        res.json(response);
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ success: false, message: 'There was an error processing the login.' });
    }
});




app.use(express.json());  // Make sure to include middleware to parse JSON

app.post('/reset-password', async (req, res) => {
    const { email, newPassword } = req.body;

    // Validate the request body
    if (!email || !newPassword) {
        return res.status(400).json({ message: 'Email and new password are required.' });
    }

    try {
        const user = await Signup.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;

        await user.save();
        res.status(200).json({ message: 'Password reset successful.' });
        res.redirect('/login');
    } catch (err) {
        console.error('Error during password reset:', err);
        res.status(500).json({ message: 'There was an error processing the password reset.' });
    }
});

// Route to fetch all unverified companies (admin page)
app.get('/api/companies/unverified', async (req, res) => {
    try {
        const unverifiedCompanies = await Detail.find({ verified: false });
        res.status(200).json(unverifiedCompanies);
    } catch (error) {
        console.error('Error fetching unverified companies:', error);
        res.status(500).json({ success: false, message: 'Error fetching unverified companies' });
    }
});

// Route to verify a company (for admin action)
app.put('/api/companies/:id/verify', async (req, res) => {
    const { id } = req.params;
    try {
        const company = await Detail.findById(id);
        if (!company) {
            return res.status(404).json({ message: 'Company not found' });
        }

        // Set the verified field to true
        company.verified = true;

        // Save the company to update the database
        await company.save();

        res.json({ success: true, company }); // Return the updated company object
    } catch (error) {
        console.error('Error verifying company:', error);
        res.status(500).json({ message: 'Error verifying company' });
    }
});


// Route to fetch all verified companies
app.get('/api/companies/verified', async (req, res) => {
    try {
        const verifiedCompanies = await Detail.find({ verified: true });
        res.status(200).json(verifiedCompanies);
    } catch (error) {
        console.error('Error fetching verified companies:', error);
        res.status(500).json({ success: false, message: 'Error fetching verified companies' });
    }
});

// Route to search for companies by service
app.get('/api/companies/search', async (req, res) => {
    const { service } = req.query;

    if (!service) {
        return res.status(400).json({ success: false, message: 'Service query parameter is required.' });
    }

    try {
        const companies = await Detail.find({
            verified: true,
            servicesProvided: { $regex: service, $options: 'i' } // Case-insensitive search
        });

        if (companies.length === 0) {
            return res.status(404).json({ success: false, message: 'No companies found for the given service.' });
        }

        res.status(200).json(companies);
    } catch (error) {
        console.error('Error fetching companies:', error);
        res.status(500).json({ success: false, message: 'Error fetching companies' });
    }
});

// Route to fetch company details
app.get('/company-details/:id', async (req, res) => {
    try {
        const company = await Detail.findById(req.params.id);
        if (!company) {
            return res.status(404).send('Company not found');
        }
        res.json(company); // Send the company data as JSON
    } catch (error) {
        console.error('Error fetching company details:', error);
        res.status(500).send('Error fetching company details');
    }
});


// Start the server
const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);  // Corrected console.log
});

// Route to search for companies by domain
app.get('/api/companies/domain/:domain', async (req, res) => {
    const { domain } = req.params;

    try {
        // Fetch verified companies where the domain matches the service category
        const companies = await Detail.find({
            domain: { $regex: new RegExp(domain, 'i') }, // Case-insensitive search
            verified: true, // Ensure only verified companies are returned
        });

        if (companies.length === 0) {
            return res.status(404).json({ success: false, message: `No companies found in the ${domain} domain.` });
        }

        res.status(200).json(companies); // Send JSON response
    } catch (error) {
        console.error('Error fetching companies:', error);
        res.status(500).json({ success: false, message: 'Error fetching companies' });
    }
});

app.get('/api/companies/domain/:domain', async (req, res) => {
    const { domain } = req.params;
    console.log(`Received request for domain: ${domain}`);

    try {
        const companies = await Detail.find({ domain: domain });
        console.log('Found companies:', companies);

        if (companies.length === 0) {
            return res.status(200).json([]); // Returning an empty array with 200 OK status
        }

        res.status(200).json(companies); // Return companies as an array
    } catch (err) {
        console.error('Error fetching companies by domain:', err);
        res.status(500).json({ error: 'Server error while fetching companies by domain' });
    }
});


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


