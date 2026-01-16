const Lead = require('../models/Lead');

exports.getLeads = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      status, 
      source, 
      sortBy = 'createdAt', 
      sortOrder = 'desc' 
    } = req.query;

    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (status) query.status = status;
    if (source) query.source = source;

    const total = await Lead.countDocuments(query);
    
    const leads = await Lead.find(query)
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      leads,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalLeads: total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const convertedLeads = await Lead.countDocuments({ status: 'Closed-Won' });
    const leadsByStage = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const leadsBySource = await Lead.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } }
    ]);
    const totalValue = await Lead.aggregate([
      { $group: { _id: null, total: { $sum: '$value' } } }
    ]);

    res.json({
      totalLeads,
      convertedLeads,
      leadsByStage,
      leadsBySource,
      totalValue: totalValue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.seedLeads = async (req, res) => {
  try {
    const leads = [];
    const statuses = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Closed-Won', 'Closed-Lost'];
    const sources = ['Website', 'Referral', 'Social Media', 'Advertisement', 'Other'];
    const names = ['John', 'Jane', 'Robert', 'Emily', 'Michael', 'Sarah', 'David', 'Lisa', 'James', 'Maria'];
    const companies = ['Tech Corp', 'Innovate Inc', 'Global Solutions', 'Digital Dreams', 'Future Tech'];
    const jobTitles = ['CEO', 'Manager', 'Developer', 'Designer', 'Analyst', 'Director'];
    
    for (let i = 0; i < 500; i++) {
      const firstName = names[Math.floor(Math.random() * names.length)];
      const lastName = `Doe${i}`;
      leads.push({
        name: `${firstName} ${lastName}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
        phone: `+1${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        company: companies[Math.floor(Math.random() * companies.length)],
        jobTitle: jobTitles[Math.floor(Math.random() * jobTitles.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        source: sources[Math.floor(Math.random() * sources.length)],
        value: Math.floor(Math.random() * 100000),
        notes: 'Sample lead for demonstration purposes',
        assignedTo: 'Sales Team',
        lastContacted: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
      });
    }

    await Lead.deleteMany({});
    await Lead.insertMany(leads);

    res.json({ message: '500 leads seeded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
