const express = require('express');
const router = express.Router();

router.get('/create-product', (req, res) => {
    res.render('create-product');
});

router.post('/create-product', (req, res) => {
    console.log(req.body);

    res.send('Product Created Successfully');
});
  // Route to handle page visit
router.get('/pagevisit', (req, res) => {
    // Get the current count from the session, or set it to 0 if it doesn't exist
    const count = req.session.page_count || 0;
   
    // Increment the count
    req.session.page_count = count + 1;
 
    // Render the template with the count variable
    res.render('product/page_view', { count: req.session.page_count });
  });

module.exports = router;