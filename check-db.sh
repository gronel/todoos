#!/bin/bash

echo "Checking MySQL connection..."

# Test MySQL connection
if mysql -u root -proot -e "SELECT 1;" 2>/dev/null; then
    echo "✓ MySQL is running and accessible"
    
    # Check if database exists
    if mysql -u root -proot -e "USE todos_db;" 2>/dev/null; then
        echo "✓ Database 'todos_db' exists"
    else
        echo "✗ Database 'todos_db' does not exist"
        echo "Creating database..."
        mysql -u root -proot -e "CREATE DATABASE todos_db;"
        echo "✓ Database created"
    fi
else
    echo "✗ MySQL is not running or credentials are incorrect"
    echo ""
    echo "To start MySQL:"
    echo "  brew services start mysql"
    echo ""
    echo "Or check MySQL status:"
    echo "  brew services list | grep mysql"
fi
