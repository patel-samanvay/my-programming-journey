#include <iostream>
using namespace std;

class palindrome{
    public:
    char word[50];
    
    void input(){
        cout << "Enter a string:";
        cin >> word;
    }
    void deletechar(char* last){
         while (*last != '\0') {
            *last = *(last + 1);
            last++;
        }
    }
    
    void logic(){
        char* front = word;
        char* rear = word;
        
        while (*rear != '\0'){
            rear++;
        }
        rear--;
        
        while (front < rear){
            if (*front == *rear){
                front++;
                rear--;
            }
            else {
                deletechar(rear);
                rear--;
            }
        }
        
    }
    
    void display(){
        cout << "Palindrome: " << word << endl;
    }
    
};

int main(){
    palindrome p;
    p.input();
    p.logic();
    p.display();
    return 0;
}

